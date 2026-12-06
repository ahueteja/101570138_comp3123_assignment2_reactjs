# Postman screenshots — follow this after the app is running

These are the remaining GUI screenshots requested by the student. The application and collection have already been tested; the Newman transcript is not a replacement for screenshots taken inside Postman.

## Prepare

1. Run `docker compose up --build -d` from the project root. If earlier tests filled the auth limiter, run `docker compose restart backend` and wait for `/health` to report `ok`.
2. Open Postman. Use a local workspace/lightweight API client if available; do not upload real credentials or connect a real production database.
3. Choose **Import → Files** and select `backend/postman/COMP3123_Assignment2.postman_collection.json`.
4. Open the imported collection's **Variables**. Keep `baseUrl` as `http://localhost:3000`. Set `usernameA` and `usernameB` to fresh names, e.g. `capture_a_101570138_01` and `capture_b_101570138_01`. Increase the suffix for a new run. `demoPassword` is a disposable local test password. Keep `token`, `tokenB`, and `employeeId` blank initially.
5. Select requests from the collection, in order. Click **Send** for each. Request 03 automatically sets `token`; request 04 sets `employeeId`; request 11 sets `tokenB`. You do not need to copy tokens manually.

## Capture these eight screenshots

Keep the request method/URL, response status, and useful body or test results visible. Save screenshots into `evidence/postman/`.

| Filename | Request | Expected result |
|---|---|---|
| `01-signup-201.png` | 02 · Signup User A | 201; safe user metadata |
| `02-login-200.png` | 03 · Login User A | 200; show **Test Results** with HTTP 200 assertion, keeping the response body/token hidden |
| `03-create-201.png` | 04 · Create employee (JSON) | 201; employee with owner ID |
| `04-list-200.png` | 05 · List my employees | 200; array containing your employee |
| `05-view-200.png` | 06 · View employee | 200; that employee's details |
| `06-search-200.png` | 07 · Search department and position | 200; matching Engineering/Developer employee |
| `07-update-200.png` | 08 · Update employee | 200; Senior Developer and salary 92000 |
| `08-delete-204.png` | 22 · Delete employee | 204; empty response body |

On macOS, use **Shift–Command–4** and select the Postman window's relevant area. Do not capture the Authorization tab, token variable values, or an unhidden login response containing the JWT. Test account names/emails use `example.com` and contain no real employee information.

Before deleting, send request 09 to test picture replacement. Select `evidence/fixtures/sample-profile.png` in the `profile_picture` file row; do not manually set a multipart Content-Type boundary. Requests 10–14 verify that User B cannot view/update/delete User A's employee. Requests 15–21 cover no results, invalid ID/token, validation, duplicates and wrong password. Request 23 verifies that the deleted employee returns 404.

## Extra failure demonstrations

- Request 09 with `evidence/fixtures/rejected-file.txt`: expected 400 invalid type.
- Request 09 with `evidence/fixtures/oversized-image.png`: expected 400 over 2 MB. Run before deleting its target employee.
- Request 24: send repeatedly until 429. This is separate from the main sequence because earlier requests consume the same 15-request auth allowance. The collection's first 23 requests otherwise stay below the limit.
- To repeat the whole collection, restart the backend limiter and use fresh usernames.

After screenshots, clear `token` and `tokenB` collection variable values before exporting. Do not export real JWTs. Add your screenshots and regenerate the submission ZIPs with `python3 scripts/package_submission.py`.

## MongoDB evidence

Database collections and employee owner/picture screenshots are in `evidence/mongodb/`. Following explicit student approval, the disposable `student_a` bcrypt-hash screenshot is included in the local project/evidence ZIPs only. `.gitignore` excludes it from public GitHub. No further MongoDB screenshot is required unless the instructor requests a different view. Never share the viewer's private `.env` password.
