# Understand the application by following one employee

## 1. Start with the files

Read these in order, keeping the app open beside the code:

1. `backend/server.js`: checks the signing secret, connects to MongoDB, and starts listening.
2. `backend/app.js`: attaches security middleware, logging, parsing, routes and error handling.
3. `backend/src/routes/users.js`: signup hashes a password; login compares it and signs a token.
4. `backend/src/middleware/auth.js`: verifies the token and sets `req.userId`.
5. `backend/src/routes/employees.js`: CRUD queries include that verified owner.
6. `frontend/src/api/client.js`: one shared Axios client sends API requests.
7. `frontend/src/auth/AuthContext.jsx`: stores login state and clears it on logout/401.
8. `frontend/src/App.jsx`: routes and forms show the API's results.
9. `docker-compose.yml`: connects the running services.

## 2. Signup and login

In React, a controlled input's `value` comes from state, and `onChange` updates that state. Submitting signup sends JSON through Axios to Express. Express validates it, bcrypt hashes the password, and Mongoose writes the user document. Login compares the supplied password to the stored hash. A match returns a signed JWT.

A JWT is an identity claim plus an expiry protected by a signature. It is not an encrypted password. The server uses its own secret to check that it was issued by this application and not changed. The `sub` claim holds the user's MongoDB ID.

**Try it:** sign in as `student_a`, refresh the page, and notice that you stay signed in. localStorage persists the token; Context makes it available to React. Log out and type `/employees` into the address bar. The route guard returns you to login.

## 3. Create an employee

The employee form keeps seven text/number/date fields in state. On submit it builds `FormData`, adds the optional picture, and Axios sends a POST. You do not manually set multipart boundaries; the browser handles them.

The server sequence is authentication → upload parsing → normalization → validation → picture processing → database insert. It ignores no security decisions: unexpected fields are rejected, and `user` is assigned from `req.userId`, not from the form.

**Try it:** create Casey Brooks in Quality Assurance, give Casey a salary and joining date, and choose the sample PNG. The preview is a temporary browser URL. After save, the displayed picture comes from `/uploads/...webp` on the server.

## 4. Why ownership must be in the query

```js
Employee.findOne({ _id: requestedId, user: req.userId })
```

This means "find the employee with this ID AND this owner." Knowing someone else's employee ID is not sufficient. React hides other users' employees, but the server is the actual enforcement point.

**Try it:** copy an employee URL while logged in as A. Log out, log in as B, and paste it. You get a 404-style inaccessible message. There is no edit/delete control for that employee. The automated integration test also tries the direct PUT/DELETE requests in both directions.

## 5. Search is a server operation

React sends `GET /employees/search?department=Engineering&position=Developer`. Express validates/escapes the text and builds a Mongoose query containing the owner plus both filters. `$options: 'i'` ignores case. Both filters combine with AND. Regex punctuation is treated literally, preventing a search like `.*` from changing the meaning of the query.

The route is defined before `/:eid`; otherwise Express could mistake the word `search` for an employee ID.

**Try it:** search for `engineering`, then add `backend`, then use a nonexistent role. Clear the filters to return to the full list. Run `node --test test/employeeSearch.test.js` from `backend/` to inspect the small query tests without running MongoDB.

## 6. Updates and deletes

Editing first fetches an employee and fills the form. PUT validates changes and saves them for the verified owner. A replacement picture is processed before the old file is cleaned up. Delete opens a native modal dialog. Only confirmation sends DELETE; successful deletion returns 204 with no body and removes the picture.

**Try it:** update Casey's salary, verify it on the details page, then delete Casey. The count changes only after the API succeeds.

## 7. Error handling and sessions

Client validation helps a person fix mistakes quickly. Backend validation protects the database even when someone uses Postman instead of React. A 400 shows a useful validation message; 409 indicates duplicate signup; 429 asks the person to wait. A protected API 401 tells Axios to remove the stale session and React redirects to login. A network error offers retry feedback rather than crashing the screen.

**Try it:** enter a bad signup username such as `bad-name`. Choose `rejected-file.txt` or the oversized fixture in the picture input. Submit a wrong password repeatedly until the 429 message appears. Restart the local backend to reset the intentional limiter test.

To demonstrate expiration quickly, from the project root:

```bash
JWT_TTL_SECONDS=2 docker compose up -d backend
```

Log out/in, wait a few seconds, then refresh an employee page. The API rejects the expired token and the UI returns to login. Restore normal behavior afterward:

```bash
docker compose up -d backend
```

The default remains one hour. Do not edit the token manually or print it in logs/screenshots.

## 8. Why Docker has different hostnames

Inside the backend container, `localhost` means that backend container. `mongo` is the MongoDB service name on the Docker network, so the URI is `mongodb://mongo:27017/comp3123_assignment2`. In a browser, `localhost` means your computer. The browser uses `http://localhost:8080`; nginx forwards the request to `http://backend:3000` internally.

MongoDB, uploads and logs are stored in named volumes. Rebuilding an image changes application code, not the stored database records. Health checks stop dependent services from starting before their dependencies are ready.

## 9. Questions to answer aloud before evaluation

- What does the browser send after login, and where is it stored?
- What could an XSS vulnerability do to a localStorage token?
- Why does every employee query contain `user: req.userId`?
- Why do we validate on both sides?
- How do we know an uploaded `.png` actually contains an image?
- What is the difference between 401, 404, 409 and 429 here?
- Why must the search route come before the ID route?
- Why does the backend use `mongo`, while the browser uses `localhost`?
- Where are pictures and logs persisted?

If you can trace the requests described above through the files, you can explain the implementation rather than memorize it.
