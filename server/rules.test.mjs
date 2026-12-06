import PocketBase from 'pocketbase'
const URL = process.env.PB || 'http://127.0.0.1:8099'
let pass = 0, fail = 0
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)) }
const denied = async (p, m) => { try { await p; ok(false, m + ' (allowed)') } catch (e) { ok(true, m) } }
const [suEmail, suPass] = (process.env.PB_SU ?? '').split(':')
if (!suEmail || !suPass) throw new Error("Set PB_SU='email:password' for a superuser on a throwaway server")
const su = new PocketBase(URL); await su.collection('_superusers').authWithPassword(suEmail, suPass)
const mk = async (email, name) => {
  const pb = new PocketBase(URL)
  const u = await pb.collection('users').create({ email, password: 'password123', passwordConfirm: 'password123', name, role: 'admin' })
  ok(u.role === 'member', 'new user forced to member')
  await pb.collection('users').authWithPassword(email, 'password123'); return pb
}
const s = Date.now()
const a = await mk(`a${s}@t.test`, 'Asker A'), b = await mk(`b${s}@t.test`, 'Asker B'), r = await mk(`r${s}@t.test`, 'Responder R'), ad = await mk(`ad${s}@t.test`, 'Admin')
await denied(a.collection('users').update(a.authStore.record.id, { role: 'admin' }), 'member cannot self-promote')
await su.collection('users').update(ad.authStore.record.id, { role: 'admin' }); await ad.collection('users').authRefresh()
const res = await ad.send('/api/ruqyah/role', { method: 'POST', body: { email: `r${s}@t.test`, role: 'responder' } })
ok(res.role === 'responder', 'admin grants responder'); await r.collection('users').authRefresh()
await denied(a.send('/api/ruqyah/role', { method: 'POST', body: { email: `a${s}@t.test`, role: 'admin' } }), 'member cannot use role route')
const t = await a.collection('threads').create({ owner: a.authStore.record.id, subject: 'Reaction during ruqyah', crisis: false, status: 'closed', assignee: r.authStore.record.id })
ok(t.status === 'open' && !t.assignee, 'thread forced open/unassigned')
await denied(a.collection('threads').create({ owner: b.authStore.record.id, subject: 'spoof' }), 'cannot create thread for someone else')
await a.collection('messages').create({ thread: t.id, body: 'My question', author: b.authStore.record.id, staff: true })
const m1 = (await a.collection('messages').getFullList({ filter: `thread="${t.id}"` }))[0]
ok(m1.author === a.authStore.record.id && m1.staff === false && m1.author_name === 'Asker A', 'author forced')
await denied(b.collection('messages').create({ thread: t.id, body: 'intrude' }), 'other member cannot post')
ok((await b.collection('threads').getFullList()).length === 0, 'other member sees no threads')
ok((await b.collection('messages').getFullList()).length === 0, 'other member sees no messages')
await denied(b.collection('threads').getOne(t.id), 'other member cannot view thread')
ok((await r.collection('threads').getFullList()).some((x) => x.id === t.id), 'responder sees thread')
await r.collection('messages').create({ thread: t.id, body: 'Reply' })
ok((await a.collection('threads').getOne(t.id)).status === 'answered', 'reply marks answered')
await denied(a.collection('threads').update(t.id, { status: 'closed' }), 'member cannot update thread')
await r.collection('threads').update(t.id, { assignee: r.authStore.record.id })
const ru = await r.collection('users').getOne(a.authStore.record.id); ok(!ru.email, 'responder cannot see asker email')
await denied(a.collection('users').getOne(r.authStore.record.id), 'member cannot view responder')
await denied(a.collection('faq').create({ question: 'q?', answer: 'a', published: true }), 'member cannot write faq')
const f = await ad.collection('faq').create({ question: 'Draft q', answer: 'a', published: false })
ok((await new PocketBase(URL).collection('faq').getFullList()).every((x) => x.id !== f.id), 'guest cannot see unpublished faq')
await ad.collection('faq').update(f.id, { published: true })
ok((await new PocketBase(URL).collection('faq').getFullList()).some((x) => x.id === f.id), 'guest sees published faq')
await denied(r.collection('messages').update(m1.id, { body: 'edit' }), 'nobody edits messages')
await a.collection('users').delete(a.authStore.record.id)
ok((await su.collection('threads').getFullList({ filter: `id="${t.id}"` })).length === 0, 'deleting account deletes threads')
console.log(`pass ${pass} fail ${fail}`)
process.exit(fail ? 1 : 0)
