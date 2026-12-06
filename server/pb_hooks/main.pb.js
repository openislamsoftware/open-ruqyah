/// <reference path="../pb_data/types.d.ts" />
// Server-side checks for "Ask a question". Each handler runs in its own
// context, so helpers are not shared between them.

// New accounts are always members. Roles are given by an admin.
onRecordCreateRequest((e) => {
  e.record.set('role', 'member')
  e.record.set('emailVisibility', false)
  e.next()
}, 'users')

// A new question starts open and unassigned, whatever the client sent.
onRecordCreateRequest((e) => {
  e.record.set('status', 'open')
  e.record.set('assignee', '')
  e.record.set('last_message_at', new DateTime())
  e.next()
}, 'threads')

// Only the asker or a responder/admin may post in a thread. The author is
// always the signed-in user; replies from staff mark the thread answered.
onRecordCreateRequest((e) => {
  const auth = e.auth
  if (!auth) throw new UnauthorizedError('Sign in first.')
  const thread = e.app.findRecordById('threads', e.record.get('thread'))
  const role = auth.get('role')
  const staff = role === 'responder' || role === 'admin'
  if (!staff && thread.get('owner') !== auth.id) throw new ForbiddenError('Not your question.')
  if (thread.get('status') === 'closed' && !staff) throw new BadRequestError('This question is closed. Please ask a new one.')
  e.record.set('author', auth.id)
  e.record.set('author_name', (auth.get('name') || (staff ? 'Responder' : 'You')).slice(0, 80))
  e.record.set('staff', staff)
  e.next()

  thread.set('status', staff ? 'answered' : 'open')
  thread.set('last_message_at', new DateTime())
  e.app.save(thread)

  // Tell the asker there is a reply, without putting the reply in the email.
  if (staff && e.app.settings().smtp.enabled) {
    try {
      const owner = e.app.findRecordById('users', thread.get('owner'))
      const appUrl = $os.getenv('APP_URL') || ''
      const message = new MailerMessage({
        from: { address: e.app.settings().meta.senderAddress, name: e.app.settings().meta.senderName },
        to: [{ address: owner.email() }],
        subject: 'Your question has a reply',
        text:
          'Assalamu alaykum,\n\nA responder has replied to your question "' + thread.get('subject') + '".\n\n' +
          'Open the app to read it: ' + appUrl + '#/ask/t/' + thread.id + '\n\n' +
          'This is not an emergency service. If you or someone else is in danger, contact your local emergency services.',
      })
      e.app.newMailClient().send(message)
    } catch (err) {
      e.app.logger().warn('reply notice not sent', 'error', String(err))
    }
  }
}, 'messages')

// Admins give or remove roles by email address, so emails never have to be
// shown to anyone in the app.
routerAdd('POST', '/api/ruqyah/role', (e) => {
  const auth = e.auth
  if (!auth || auth.get('role') !== 'admin') throw new ForbiddenError('Admins only.')
  const body = e.requestInfo().body
  const role = String(body.role || '')
  if (!['member', 'responder', 'admin'].includes(role)) throw new BadRequestError('Unknown role.')
  let user
  try {
    user = e.app.findAuthRecordByEmail('users', String(body.email || '').trim().toLowerCase())
  } catch (_) {
    throw new NotFoundError('No account with that email.')
  }
  if (user.id === auth.id && role !== 'admin') throw new BadRequestError('You cannot remove your own admin role.')
  user.set('role', role)
  e.app.save(user)
  return e.json(200, { id: user.id, name: user.get('name'), role })
}, $apis.requireAuth())
