# Testing and submission evidence

## Automated local verification

Verified on December 4, 2026 with Node.js 26.13.0: `npm test` passed all 6 tests (0 failures); `npm run check` passed. Dependency installation reported 0 known vulnerabilities. Render is configured for Node.js 22; execution on that runtime and browser visual verification remain pending.

Run `npm test` for real HTTP requests against an ephemeral local Express server with a test store. Tests cover POST/GET round trips, normal and urgent priority rules, invalid fields, malformed JSON, oversized payloads, database failure responses, health, homepage, and unknown routes. Run `npm run check` for JavaScript syntax verification. These tests exercise application behavior; they do not connect to a cloud database.

## Live verification (required after deployment)

Import [the Postman collection](campus-requests.postman_collection.json). Set `baseUrl` to the Render URL without a trailing slash. Run requests in order, and save screenshots with the request URL, method, response body, and status code visible.

| Test | Action | Expected evidence |
|---|---|---|
| Healthy deployment | GET `/api/health` | 200; database connected |
| Create | POST valid sample JSON | 201; generated id, timestamp, high priority |
| Retrieve | GET `/api/items` | 200; previously created record appears |
| Reject invalid input | POST invalid sample JSON | 400; validation message |
| Browser interaction | Submit a uniquely titled request in UI | Success message and displayed record |
| Database persistence | Refresh, then restart/redeploy Render and load again | Same record id still appears |
| Independent storage check | View `requests` in the database console | Same record id, title, and timestamp |
| Automatic deployment | Push a documentation change to GitHub | Successful Render deployment with matching commit |

Do not screenshot database connection strings or environment-variable values. Do not label sample responses as actual results.

## Submission checklist

- [ ] Fill in members, section, and date in the submission.
- [ ] Review the [reflection and diagram](reflection.md) and explain the responsibility division in your own words.
- [ ] Supply the real public GitHub repository URL and Render URL in [README](../README.md).
- [ ] Capture Render's successful build and live app in a browser.
- [ ] Capture Postman evidence for 200, 201, and 400.
- [ ] Capture a cloud database record and its matching rendered item.
- [ ] Verify persistence after restart or redeployment.

Cloud evidence is pending until these steps are performed against an actual deployment.
