# Verification report — November 26, 2026

All tests described as passed below were executed against this project. Screenshots show actual application/database states. No Postman GUI screenshot is claimed.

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

- Student chose to capture 5–8 Postman GUI screenshots manually. Exact instructions: `docs/POSTMAN_SCREENSHOTS.md`.
- The password-hash screenshot was captured after explicit student approval and is included only in local ZIPs, not public GitHub.
- Student must complete the official D2L AI Usage Declaration and upload the final deliverables.

The integration suite creates disposable `e2e_*` users and removes its employees/images. Newman creates synthetic Postman accounts. A first collection run exposed a query export-format defect; it was corrected and a clean successful rerun is the included transcript. Those first-run synthetic accounts are harmless local test data. The two marking accounts can still be seeded/reused independently.

## Reverification — December 6, 2026

Dependencies installed with npm ci; both installations reported zero known vulnerabilities. Frontend production build passed. All four backend tests passed, including the live integration test with 47 API responses. Docker images rebuilt and all four services are running. Frontend uses localhost:8085 because another project occupies 8080; FRONTEND_PORT is now configurable. Browser confirmed signup success, login success, protected redirect, and authenticated employee directory. Earlier screenshot evidence remains from November 26; this check does not claim all UI scenarios were repeated.
