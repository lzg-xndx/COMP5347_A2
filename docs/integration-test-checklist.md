# Integration and Robustness Test Checklist

Manual integration tests for the COMP5347 Quiz Game.  
Steps match how this project actually works (browser + Postman).

---

## Authentication

| Test Case | Steps | Expected Result | Status |
| --- | --- | --- | --- |
| Register valid user | Register with a new username: testuser123 and matching passwords: password123| Account created; user can log in |Passed |
| Register password mismatch | Enter different values in Password and Confirm Password (password12)| Form shows Passwords do not match; no API call |Passed |
| Register duplicate username | Register twice with the same username | API returns 409 |Passed |
| Login success | Log in with correct username and password | Token stored; user reaches home or admin page |Passed |
| Login wrong password | Log in with wrong password | Error shown; API returns 401 |Passed |
| Login rate limit | Send many login requests quickly | API returns 429 after limit |Passed |
| Protected page without login | Open `/attempts` or `/home` while logged out | Redirect to login page (`/`) |Passed |
| Protected API without token | Postman: GET `http://localhost:4000/api/quiz/attempts/me` with no Bearer token | API returns 401 with error envelope |Passed |
| Invalid JWT | Postman: GET `http://localhost:4000/api/quiz/attempts/me` with a fake Bearer token | API returns 401 |Passed |
| Logout | Click Logout from leaderboard while logged in | Token cleared; redirect to `/` |Passed |

---

## Quiz Flow (Categorised Quizzes)

| Test Case | Steps | Expected Result | Status |
| --- | --- | --- | --- |
| Load categories | Log in → open Play → category page (`/categories`) | Active categories listed |Passed |
| Start quiz from category | Pick a category → Start quiz | Quiz loads on `/quiz` |Passed |
| Category with too few questions | Use a category with fewer than 6 active questions | Error when loading quiz (API 400) |Passed |
| Load valid quiz | Pick a category with at least 6 active questions | 6 questions load; options shown |Passed |
| Answer locking | Select an option → Confirm Answer | That question is locked; answer cannot be changed | Passed|
| Finish before all confirmed | On last question, click Finish with grey step dots | Reminder: “Please complete all questions.” |Passed |
| Submit valid quiz | Confirm all questions → Finish Quiz | Score on result page; attempt saved |Passed |
| Submit while saving | Click Finish once and wait | Button shows saving state; no double submit |Passed |
| Submit duplicate question IDs | In Postman, log in as a normal user and send `POST http://localhost:4000/api/quiz/submit` with a valid Bearer token. Use 6 answers, but repeat the same `questionId` in two answers. | API returns 400 {"success": false,"error": "Duplicate questionId in answers"} |Passed |
| Submit too few answers | Submit body with fewer than 6 answers | API returns 400 |Passed |
| Invalid option index | `selectedOptionIndex` not in 0–3 (Postman) | API returns 400 |Passed |
| Wrong category on submit | Submit answers for questions not in chosen category | API returns 400 |Passed |
| View my attempts | Log in → My Attempts | Only current user’s attempts listed |Passed |
| Leaderboard | Open Leaderboard | Scores listed, highest first |Passed |

---

## Admin Access

| Test Case | Steps | Expected Result | Status |
| --- | --- | --- | --- |
| Normal user calls admin API | In postman, GET `http://localhost:4000/api/admin/questions` Authorization: Bearer USER_TOKEN | API returns 403 |Passed |
| Admin login | Log in as `admin` | Redirect to admin question list |Passed |
| Admin creates valid question | Fill form with 4 options and category | Question created |Passed |
| Admin creates invalid question | Submit missing text or wrong option count | Validation error |Passed |
| Disable question | Toggle question to inactive. Then confirm `GET /api/admin/questions` shows that question as inactive. Since player quiz API only returns active questions, inactive questions should not be used in quiz. | Question not returned in player quiz |Passed |
| Bulk import valid JSON | Paste valid JSON array → Import | `inserted` counts returned |Passed |
| Bulk import invalid JSON | Paste invalid JSON or bad fields | Validation error |Passed |

---

## API Consistency

| Test Case | Steps | Expected Result | Status |
| --- | --- | --- | --- |
| Success envelope | In Postman: send `GET http://localhost:4000/api/health` | Response body: `{ "success": true, "data": { "status": "ok" } }` |Passed |
| Error envelope | In Postman: send `GET http://localhost:4000/api/quiz?category=Web&limit=999` | Response body: `{ "success": false, "error": "..." }` |Passed |
| Unknown route | In Postman: send `GET http://localhost:4000/api/not-a-real-route` | Status 404; body: `{ "success": false, "error": "..." }` |Passed |
| Invalid JSON body | In Postman: `POST http://localhost:4000/api/auth/login` with raw body `{ broken json` | Status 400; error message about invalid JSON |Passed |

---

## How We Tested

- Browser (Chrome / Edge): login, register, quiz, admin UI  
- Postman: `docs/api.postman_collection.json`

Focus areas for integration:

- JWT auth and protected routes  
- Categorised quiz rules (category required, server-side checks)  
- Input validation and clear error messages  
- Same JSON response shape on all APIs  

Fill in **Status** after each test (e.g. Passed / Failed). Only mark Passed if you ran that test.
