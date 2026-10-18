# API Contract

Short reference for the backend routes this app uses.

Base URL:

- `http://localhost:4000/api`

Response shape (all routes):

- Success: `{ "success": true, "data": any }`
- Error: `{ "success": false, "error": string }`

Common auth header:

- `Authorization: Bearer <jwt_token>`

---

## Game Variation: Categorised Quizzes

This project implements the "Categorised quizzes" variation.

- Users must select a category before starting a quiz.
- Only questions belonging to the selected category will be returned.
- The `category` field is required in:
  - `GET /quiz`
  - `POST /quiz/submit`
- All submitted answers must correspond to questions within the selected category.

## 1) Auth APIs

### POST `/auth/register`

Create a normal user account.

Request body:

```json
{
  "username": "alice",
  "password": "password123"
}
```

Validation:

- `username`: string, min 3, max 32
- `password`: string, min 6, max 128

Success response (201):

```json
{
  "success": true,
  "data": {
    "token": "jwt...",
    "user": {
      "id": "objectId",
      "username": "alice",
      "role": "user"
    }
  }
}
```

Possible errors:

- `400` invalid input
- `409` username already taken

### POST `/auth/login`

Login with username and password.

Request body:

```json
{
  "username": "alice",
  "password": "password123"
}
```

Success response (200):

```json
{
  "success": true,
  "data": {
    "token": "jwt...",
    "user": {
      "id": "objectId",
      "username": "alice",
      "role": "user"
    }
  }
}
```

Possible errors:

- `400` invalid input
- `401` invalid credentials
- `429` too many requests (rate limit)

### GET `/auth/me`

Get current authenticated user profile.

Auth: required

Success response (200):

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "objectId",
      "username": "alice",
      "role": "user"
    }
  }
}
```

Possible errors:

- `401` unauthorized / invalid token

---

## 2) Quiz APIs

### GET `/quiz/categories`

List distinct active categories.

Success response (200):

```json
{
  "success": true,
  "data": ["Math", "Science", "Web"]
}
```

### GET `/quiz?category=<string>&limit=<6..10>`

Get a shuffled quiz question list for one category.

Query params:

- `category`: string, required
- `limit`: integer, optional, default `6`, min `6`, max `10`

Success response (200):

```json
{
  "success": true,
  "data": [
    {
      "_id": "questionId",
      "text": "2 + 2 = ?",
      "options": ["1", "2", "3", "4"],
      "category": "Math"
    }
  ]
}
```

Notes: list is shuffled per request; correct answers are not included in this response.

Possible errors:

- `400` invalid query
- `400` not enough active questions in selected category

### POST `/quiz/submit`

Submit one completed quiz attempt.

Auth: required

Request body:

```json
{
  "category": "Math",
  "answers": [
    { "questionId": "objectId1", "selectedOptionIndex": 2 },
    { "questionId": "objectId2", "selectedOptionIndex": 1 }
  ]
}
```

Validation:

- `category`: string, required
- `answers`: array, min 6, max 10
- each answer:
  - `questionId`: string, valid ObjectId
  - `selectedOptionIndex`: integer 0..3
- duplicate `questionId` not allowed
- all questions must exist, be active, and belong to the submitted category

Success response (201):

```json
{
  "success": true,
  "data": {
    "attemptId": "objectId",
    "score": 5
  }
}
```

Possible errors:

- `400` invalid body / duplicate question / invalid questionId / question mismatch
- `401` unauthorized
- `429` too many requests (rate limit)

### GET `/quiz/attempts/me`

Get current user's attempt history.

Auth: required

Success response (200):

```json
{
  "success": true,
  "data": [
    {
      "_id": "attemptId",
      "score": 5,
      "category": "Math",
      "answers": [
        {
          "questionId": {
            "_id": "questionId",
            "text": "2 + 2 = ?",
            "options": ["1", "2", "3", "4"],
            "category": "Math"
          },
          "selectedOptionIndex": 3,
          "isCorrect": true
        }
      ],
      "createdAt": "2026-05-01T00:00:00.000Z"
    }
  ]
}
```

Possible errors:

- `401` unauthorized

### GET `/quiz/leaderboard?limit=<1..200>`

Get leaderboard results.

Query params:

- `limit`: integer, optional, default `50`, min `1`, max `200`

Success response (200):

```json
{
  "success": true,
  "data": [
    {
      "attemptId": "objectId",
      "username": "alice",
      "score": 6,
      "category": "Math",
      "createdAt": "2026-05-01T00:00:00.000Z"
    }
  ]
}
```

Possible errors:

- `400` invalid query

---

## 3) Admin APIs

All admin APIs require:

- valid JWT auth
- user role = `admin`

### GET `/admin/questions`

List all questions.

Success response (200):

```json
{
  "success": true,
  "data": [
    {
      "_id": "questionId",
      "text": "2 + 2 = ?",
      "options": ["1", "2", "3", "4"],
      "correctOptionIndex": 3,
      "category": "Math",
      "isActive": true,
      "createdAt": "2026-05-01T00:00:00.000Z",
      "updatedAt": "2026-05-01T00:00:00.000Z"
    }
  ]
}
```

### POST `/admin/questions`

Create one question.

Request body:

```json
{
  "text": "2 + 2 = ?",
  "options": ["1", "2", "3", "4"],
  "correctOptionIndex": 3,
  "category": "Math",
  "isActive": true
}
```

Validation:

- `text`: string, min 1, max 500
- `options`: array of exactly 4 strings, each min 1, max 200
- `correctOptionIndex`: integer 0..3
- `category`: string, min 1, max 64
- `isActive`: optional boolean

Success response (201): created question object

### PATCH `/admin/questions/:id`

Partial update question.

Request body: any subset of create fields above.

Possible errors:

- `400` invalid id or body
- `404` question not found

### PATCH `/admin/questions/:id/toggle`

Toggle active status.

Request body:

```json
{
  "isActive": false
}
```

Possible errors:

- `400` invalid id or body
- `404` question not found

### DELETE `/admin/questions/:id`

Delete one question.

Success response (200):

```json
{
  "success": true,
  "data": { "deleted": true }
}
```

Possible errors:

- `400` invalid id
- `404` question not found

### POST `/admin/questions/bulk`

Bulk import questions.

Request body:

```json
{
  "items": [
    {
      "text": "Question text",
      "options": ["A", "B", "C", "D"],
      "correctOptionIndex": 1,
      "category": "Web",
      "isActive": true
    }
  ]
}
```

Validation:

- `items`: array, min 1, max 500
- each item follows create question schema

Success response (201):

```json
{
  "success": true,
  "data": {
    "inserted": 10,
    "skipped": 2,
    "duplicates": [
      {
        "text": "Question text",
        "category": "Web",
        "reason": "Already exists in database"
      }
    ]
  }
}
```

Possible errors:

- `400` invalid body

