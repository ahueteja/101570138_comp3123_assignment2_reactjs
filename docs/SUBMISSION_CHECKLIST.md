# Submission checklist — 101570138

## Ready

- [x] Updated Assignment 1 backend with exact endpoint paths/status codes.
- [x] React signup/login, protected routes and logout.
- [x] Employee list, add, view, update and delete confirmation.
- [x] Owner-scoped employee access and backend department/position search.
- [x] Profile picture upload, preview, display, replacement and rejection handling.
- [x] Input validation, JWT/password hashing, Helmet, CORS and auth rate limits.
- [x] Health check and local application logging.
- [x] Docker Compose: MongoDB, mongo-express, backend and frontend; persistent volumes.
- [x] README, frontend/backend env examples, Dockerfiles and gitignore.
- [x] Updated Postman collection; 23-request Newman run passed.
- [x] React CRUD screenshots: 8.
- [x] Search screenshots: 3.
- [x] Signup/login/error, upload rejection, logout/expiry/429 and two-user UI evidence.
- [x] MongoDB database, employee owner/profile_picture, and approved disposable test-account hash screenshots (hash local ZIP only).
- [x] Combined project, separate backend/frontend and evidence ZIP packaging script.
- [x] Combined repository created under the confirmed personal account `ahueteja`.

## Student completion steps

- [ ] Capture the 8 Postman GUI screenshots using `docs/POSTMAN_SCREENSHOTS.md`. Save under `evidence/postman/`.
- [ ] Review code and `docs/LEARNING_WALKTHROUGH.md`; practice the two-user scenario.
- [ ] Complete the official AI Usage Declaration from D2L. `docs/AI_USAGE.md` is a factual draft record, not the official form.
- [ ] After adding screenshots, run `python3 scripts/package_submission.py` again.
- [ ] Upload the requested ZIPs/screenshots/collection and repository links to the course submission page. No course upload has been performed by Codex.

## ZIP files

Created beside the project folder in `outputs/`:

- `101570138_COMP3123_Assignment2_Project.zip`: canonical combined layout for Docker.
- `101570138_COMP3123_Assignment2_Backend.zip`: backend source only.
- `101570138_COMP3123_Assignment2_Frontend.zip`: frontend source only.
- `101570138_COMP3123_Assignment2_Evidence.zip`: current screenshots and reports; currently missing manual Postman captures; approved hash evidence is included locally.

Every ZIP excludes `node_modules`/`node_module`, `.git`, actual `.env` files, build output, generated uploads and runtime logs. Safe `.env.example` files and deliberate log samples are included. The script validates ZIP integrity and writes `SHA256SUMS.txt`.

## Repository layout decision

The assignment's Docker instructions explicitly require a single repository containing `frontend/` and `backend/`, named `101570138_comp3123_assignment2_reactjs`. That is the canonical submission. Use one combined repository on the confirmed personal account `ahueteja`; the root README links directly to its backend and frontend folders. Docker is the chosen deployment option, so no cloud hosting is claimed.
