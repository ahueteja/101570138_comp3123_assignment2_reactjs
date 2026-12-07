# Verification report — November 26, 2026

All tests described as passed below were executed against this project. Screenshots show actual application/database states. Postman GUI screenshots were added on December 6.

| Area | Result | Evidence |
|---|---|---|
| Frontend production build | Passed with Vite | `npm run build`; Docker build also passed |
| Backend search unit tests | 3 passed | `evidence/operations/api-test-results.txt` |
| Live integration test | Passed: 47 checked API responses plus assertions | Same report; test source `backend/test/api.integration.test.js` |
| Exported Postman collection | 23 requests, 25 assertions, 0 failures via Newman | `evidence/operations/newman-results.txt` |
| Dependency audits | Backend and frontend: 0 known vulnerabilities reported at verification time | `npm audit`; not a guarantee of no vulnerabilities |
| Docker stack | All four services started; MongoDB/backend health checks passed | `evidence/operations/docker-services.json` |
| React CRUD | Create, read, update, confirmation, delete all verified through UI | 8 screenshots in `evidence/react/` |
| Search | Department, both filters, no results | 3 screenshots in `evidence/search/` |
| Authentication | Signup validation/success, email login, wrong-password handling | `evidence/auth/` |
| Two-user security | Separate directories/search results; reciprocal view/edit rejection | `evidence/security/02` through `07` |
| Direct unauthorized changes | PUT and DELETE rejected in both directions | Integration test and Postman collection results |
| Upload restrictions | Valid upload/preview, wrong MIME, forged PNG contents, oversized file | UI screenshots + integration tests |
| Image lifecycle | Replacement and deletion remove old files | Integration assertions |
| Protected routes/logout | Logged-out employee URL redirects to login | `evidence/security/01-logged-out-protected-route.jpg` |
| Expired session | Actual two-second JWT demo redirects; normal one-hour default restored | `evidence/security/10-expired-session-redirect.jpg` |
| Rate limit | Actual repeated UI login shows 429 feedback | `evidence/security/11-rate-limit-429.jpg`; API test checks Retry-After |
| Health | Reports connected database and service status | `evidence/operations/01-health-check.jpg` |
| Logging | Real backend JSON Lines excerpt exported and rendered for screenshot | `evidence/operations/03-local-logging.jpg` + original `.jsonl` |
| MongoDB | Actual database collections, employee owner/picture path, and approved disposable test-account hash (local ZIP only) | `evidence/mongodb/` |
| Responsive view | Browser inspected at measured 811px layout width; table scrolls | `evidence/operations/02-responsive-811px.jpg` |

The browser's native viewport stopped at 811px despite requesting a narrower width. The CSS includes mobile layouts down to 390px, but an actual 390px browser layout was not verified in this environment. Test on a phone or browser responsive mode before presentation.

## Important remaining items

- Completed December 6: 22 Postman GUI screenshots cover health, signup/login, employee CRUD/search, ownership rejection, and validation/authentication failures. Upload request 09 did not load in Postman and rate-limit request 24 was not repeated during this capture; earlier UI/API upload and rate-limit evidence remains available.
- The password-hash screenshot was captured after explicit student approval and is included only in local ZIPs, not public GitHub.
- The original D2L declaration form is now completed as `aud.pdf`; student must review it and upload the final deliverables.

The integration suite creates disposable `e2e_*` users and removes its employees/images. Newman creates synthetic Postman accounts. A first collection run exposed a query export-format defect; it was corrected and a clean successful rerun is the included transcript. Those first-run synthetic accounts are harmless local test data. The two marking accounts can still be seeded/reused independently.

## Reverification — December 6, 2026

Both npm ci installations succeeded with zero reported known vulnerabilities. Frontend production build passed. All four backend tests passed, including live integration with 47 API responses. Docker rebuilt successfully and all four services run. Browser verified signup, login, and authenticated directory. Frontend uses localhost:8085 because another project occupies 8080; FRONTEND_PORT is configurable. Earlier screenshots remain from November 26. Source published to GitHub on December 6.
