# PeopleDesk backend — 101570138

Node.js/Express/MongoDB API extending the supplied Assignment 1 project. See the combined repository's root README for the complete setup, API reference, security design and tests.

## Standalone local setup

```bash
npm ci
cp .env.example .env
# Configure a MongoDB connection to comp3123_assignment2 and a random JWT_SECRET.
# Use CORS_ORIGIN=http://localhost:5173 for local React/Vite development.
npm run dev
```

Requires Node.js 22.12+ (the Docker image uses Node 22) and MongoDB. `npm test` runs search tests; live API tests additionally require `API_TEST_URL=http://localhost:3000/api/v1` and the matching JWT_SECRET. In the combined checkout, tests load the root `.env` for the secret. In a standalone backend checkout, export JWT_SECRET in your shell before the live tests.

Base paths: `/api/v1/user` for signup/login; `/api/v1/emp/employees` for owner-scoped CRUD; `/api/v1/emp/employees/search` for department/position search. Delete uses `?eid=`. POST/PUT accept JSON or multipart fields and one `profile_picture` file. GET `/health` reports server/database status. Logs are written to `logs/application.log` without request bodies or credentials.

Import `postman/COMP3123_Assignment2.postman_collection.json` into Postman. The original Assignment 1 collection is retained only as historical input; use the Assignment 2 collection for submission.

For the four-service Docker setup, use the combined repository root, not this subfolder. No `.env`, generated uploads, logs, or `node_modules` belong in the submitted ZIP.
