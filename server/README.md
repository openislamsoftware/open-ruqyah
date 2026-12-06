# Server for "Ask a question"

The reading part of Open Ruqyah is a static, offline app and needs no server. Only the
**Ask** tab talks to this server: accounts, private questions, replies and the public list
of answered questions. It is [PocketBase](https://pocketbase.io) (one binary, SQLite) with:

- `pb_migrations/`: the collections and their access rules.
- `pb_hooks/`: server-side checks (new accounts are always members, authors are always the
  signed-in user, reply notices) and the admin-only role route.

## Roles

| Role | Can |
|---|---|
| member (default) | ask questions, see and reply in their own threads, delete their account |
| responder | everything above, plus read and answer every question, assign and close threads |
| admin | everything above, plus give roles and edit the public list of answers |

Responders never see askers' email addresses. Admins give roles by email from the app
(Ask → Manage responders); the first admin is set in the PocketBase dashboard.

## Run it

```sh
docker build -t ruqyah-api server/
docker run -d --name ruqyah-api -p 8090:8090 \
  -e APP_URL=https://your-app-address/ \
  -v "$PWD/pb_data:/pb/pb_data" ruqyah-api
docker exec ruqyah-api /pb/pocketbase superuser upsert you@example.com 'a-long-password' --dir /pb/pb_data
```

Put it behind HTTPS (the proxy must send `X-Real-IP`), then:

1. Open `https://<server>/_/`, sign in as the superuser, create your own app account in the
   **users** collection (or sign up in the app) and set its `role` to `admin`.
2. Optional: under Settings → Mail settings add SMTP so the server can send password resets
   and "your question has a reply" notices. Then set `EMAIL_ENABLED = true` in
   `src/config.ts`.
3. Set `API_URL` in `src/config.ts` to the server's address and rebuild the app.

Back up `pb_data/` regularly: it holds every account and message.

## Test the rules

`server/rules.test.mjs` signs up throwaway users against a local server and checks who can
read and write what. Run a local server, exclude 127.0.0.1 from rate limits in the
dashboard, then `PB=http://127.0.0.1:8090 PB_SU='email:password' node server/rules.test.mjs`.
