/// <reference path="../pb_data/types.d.ts" />
// Collections and access rules for "Ask a question".
// Roles live on users.role: "member" (default), "responder", "admin".
// Questions are private to the asker and to responders/admins. Admins can
// publish an anonymised question and answer to the public FAQ.

const STAFF = '(@request.auth.role = "responder" || @request.auth.role = "admin")'
const ADMIN = '@request.auth.role = "admin"'

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    users.fields.add(new SelectField({ name: 'role', values: ['member', 'responder', 'admin'], maxSelect: 1 }))
    users.listRule = `id = @request.auth.id || ${ADMIN}`
    users.viewRule = `id = @request.auth.id || ${STAFF}`
    users.createRule = ''
    users.updateRule = 'id = @request.auth.id && @request.body.role:isset = false'
    users.deleteRule = 'id = @request.auth.id'
    app.save(users)

    const threads = new Collection({
      type: 'base',
      name: 'threads',
      fields: [
        { name: 'owner', type: 'relation', collectionId: users.id, cascadeDelete: true, maxSelect: 1, required: true },
        { name: 'subject', type: 'text', min: 3, max: 140, required: true },
        { name: 'status', type: 'select', values: ['open', 'answered', 'closed'], maxSelect: 1 },
        { name: 'crisis', type: 'bool' },
        { name: 'assignee', type: 'relation', collectionId: users.id, cascadeDelete: false, maxSelect: 1 },
        { name: 'last_message_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_threads_owner ON threads (owner)', 'CREATE INDEX idx_threads_status ON threads (status, last_message_at)'],
      listRule: `owner = @request.auth.id || ${STAFF}`,
      viewRule: `owner = @request.auth.id || ${STAFF}`,
      createRule: '@request.auth.id != "" && @request.body.owner = @request.auth.id',
      updateRule: STAFF,
      deleteRule: `owner = @request.auth.id || ${ADMIN}`,
    })
    app.save(threads)

    const messages = new Collection({
      type: 'base',
      name: 'messages',
      fields: [
        { name: 'thread', type: 'relation', collectionId: threads.id, cascadeDelete: true, maxSelect: 1, required: true },
        { name: 'author', type: 'relation', collectionId: users.id, cascadeDelete: false, maxSelect: 1 },
        { name: 'author_name', type: 'text', max: 80 },
        { name: 'staff', type: 'bool' },
        { name: 'body', type: 'text', min: 1, max: 5000, required: true },
        { name: 'created', type: 'autodate', onCreate: true },
      ],
      indexes: ['CREATE INDEX idx_messages_thread ON messages (thread, created)'],
      listRule: `thread.owner = @request.auth.id || ${STAFF}`,
      viewRule: `thread.owner = @request.auth.id || ${STAFF}`,
      // The hook checks the asker owns the thread (or is staff) and fills in the author.
      createRule: '@request.auth.id != ""',
      updateRule: null,
      deleteRule: ADMIN,
    })
    app.save(messages)

    const faq = new Collection({
      type: 'base',
      name: 'faq',
      fields: [
        { name: 'question', type: 'text', min: 3, max: 1000, required: true },
        { name: 'answer', type: 'text', min: 1, max: 8000, required: true },
        { name: 'published', type: 'bool' },
        { name: 'sort', type: 'number' },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      listRule: `published = true || ${ADMIN}`,
      viewRule: `published = true || ${ADMIN}`,
      createRule: ADMIN,
      updateRule: ADMIN,
      deleteRule: ADMIN,
    })
    app.save(faq)

    const settings = app.settings()
    settings.meta.appName = 'Open Ruqyah'
    settings.batch.enabled = false
    // Behind a reverse proxy (Traefik, Caddy, nginx) so rate limits see the visitor's address.
    settings.trustedProxy.headers = ['X-Real-IP']
    settings.rateLimits.enabled = true
    settings.rateLimits.rules = [
      ...settings.rateLimits.rules,
      { label: 'users:create', audience: '', duration: 3600, maxRequests: 5 },
      { label: 'threads:create', audience: '', duration: 3600, maxRequests: 10 },
      { label: 'messages:create', audience: '', duration: 60, maxRequests: 10 },
    ]
    app.save(settings)
  },
  (app) => {
    for (const name of ['faq', 'messages', 'threads']) app.delete(app.findCollectionByNameOrId(name))
    const users = app.findCollectionByNameOrId('users')
    users.fields.removeByName('role')
    app.save(users)
  },
)
