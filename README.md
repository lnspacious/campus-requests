# Campus Requests

A Platform Technology final project: students submit campus issues, Express validates input and calculates priority, and managed PostgreSQL stores the requests. The browser retrieves the latest 100 records. Urgent submissions receive high priority; normal submissions receive standard priority.

## Run locally

1. Install Node.js 22 or newer.
2. Create a PostgreSQL project on Neon (or another managed PostgreSQL provider). Copy its connection URL. Use a provider-supported TLS setting with certificate verification, such as `sslmode=verify-full`.
3. Copy [.env.example](.env.example) to `.env` and replace `DATABASE_URL`. Never commit credentials.
4. Run `npm ci`, then `npm start` (PowerShell users with script restrictions can use `npm.cmd`).
5. Open <http://localhost:3000>.

The application creates its table on startup. The database role therefore needs permission to create tables in the selected database. It will fail to start if the database is unavailable; it does not silently substitute temporary storage.

## Deploy to Render

1. Create a **public** GitHub repository. From this project folder run `git init`, `git add .`, `git commit -m "Build Campus Requests PaaS project"`, and `git branch -M main`. Add the repository URL with `git remote add origin YOUR_REPOSITORY_URL`, then run `git push -u origin main`.
2. In Render, create a Blueprint connected to that repository. Render reads [render.yaml](render.yaml). Alternatively create a Node Web Service with build command `npm ci`, start command `npm start`, and health check `/api/health`.
3. Set the secret `DATABASE_URL` in Render to your managed database connection URL. Never put it in source code, screenshots, or the report. Set `NODE_VERSION` to `22` if configuring manually.
4. Deploy and inspect the build/startup logs. The health check must return 200 before considering deployment successful. Check current free-tier availability and limits with each provider; sleeping services may take time to wake.
5. Open the assigned `https://YOUR-SERVICE.onrender.com` URL. Submit a request and refresh. Confirm the record is still present after restarting or redeploying the application.
6. Push a small documentation change and capture Render's successful automatic deployment for that commit.

## API contract

| Method | Route | Success | Errors |
|---|---|---|---|
| GET | `/api/items` | 200 with `{ "items": [...] }` | 503 database unavailable |
| POST | `/api/items` | 201 with `{ "item": {...} }` | 400 invalid input/JSON; 413 oversized body; 503 database unavailable |
| GET | `/api/health` | 200 database connected | 503 database unavailable |

POST accepts `Content-Type: application/json` and this body:

```json
{
  "title": "Broken projector",
  "category": "Technology",
  "description": "The projector in Room 204 will not turn on.",
  "urgency": "urgent"
}
```

Titles must contain 3–100 characters after trimming; descriptions 10–1000. Category must be Facilities, Technology, Library, or Other. Urgency must be normal or urgent. The server ignores client-supplied priority and derives it from urgency. SQL parameters protect query values, and the UI inserts user content as text.

## Validation and submission

Run `npm test` and `npm run check`. Automated API tests use an injected in-memory test store and **do not prove cloud database persistence**. Follow [testing and evidence](docs/testing.md) for live verification. Import [the Postman collection](docs/campus-requests.postman_collection.json) and change its `baseUrl` variable to the actual deployed URL.

- [PaaS reflection and system diagram](docs/reflection.md)
- [Testing and evidence checklist](docs/testing.md)

This public classroom demo has no authentication or moderation. Use non-sensitive sample data. A production service would need access controls, abuse protection, monitoring, and an appropriate backup policy.

## Submission details — fill after deployment

| Field | Value |
|---|---|
| Members / section / date | To be supplied |
| Public GitHub URL | https://github.com/lnspacious/campus-requests |
| Render URL | Not yet deployed |
| Managed database | Neon PostgreSQL (proposed; not yet provisioned) |
| Persistence evidence | Pending live verification |
