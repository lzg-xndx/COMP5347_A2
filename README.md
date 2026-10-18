# COMP5347 Assignment 2 Quiz Game

This project is a single-player online quiz game built with the MERN stack.

Technologies used:

- MongoDB
- Express
- React
- Node.js

The system includes player pages and admin pages.

Player features:

- Register and login
- Choose a quiz category
- Play quizzes
- View quiz attempts
- View leaderboard

Admin features:

- Add questions
- Edit questions
- Delete questions
- Enable or disable questions
- Bulk import questions
- Automatically prevent duplicate questions during creation, editing, and bulk import

---

# Approved Game Variation

Our approved variation is **Categorised Quizzes**.

Players must choose a category before starting a quiz. The backend only returns active questions from the selected category. When a quiz is submitted, the backend validates that all answers belong to the same category to prevent cross-category submissions.

**Design Decisions and Justification:**

- The category field is defined directly in the Question model as a required string. Admins must specify a category when creating or importing questions, which keeps the question bank organised.
- The frontend fetches the available category list dynamically from the backend on the `/categories` page. No hardcoding is needed, so new categories appear automatically when admins add questions.
- Duplicate detection uses the combination of **question text and category** as the unique key. A question is only rejected if both its text and category match an existing entry. This means the same question text can legitimately appear under different categories — for example, "Which planet is closest to the Sun?" could belong to either Science or Geography, and each entry serves a distinct quiz context.
- This variation is straightforward for users and provides a clear boundary for frontend and backend validation, making it well-suited for full implementation and testing within the project timeline.

---

# Setup Instructions

## Backend Setup

Go to the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder by copying `.env.example`:

```bash
cp .env.example .env
```

Make sure the `.env` file contains:

```env
MONGO_URL=mongodb://127.0.0.1:27017/comp5347_quiz
JWT_SECRET=change_this_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
PORT=4000
```

Environment variables:

- `MONGO_URL`: MongoDB database URL
- `JWT_SECRET`: secret used for JWT signing
- `JWT_EXPIRES_IN`: JWT token expiry time
- `CLIENT_ORIGIN`: frontend URL for CORS
- `PORT`: backend server port

Start MongoDB (macOS):
```bash
brew services start mongodb-community
```

Seed sample data:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

Backend API:

```text
http://localhost:4000/api
```

---

## Frontend Setup

Go to the frontend folder:

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

Frontend URL:

```text
http://localhost:5173
```

---

# System Overview

The React frontend communicates with the Express backend through REST APIs.

The backend uses:

- Routes for API endpoints
- Controllers for business logic
- Middleware for authentication and validation
- Mongoose models for MongoDB operations

JWT authentication is used for protected routes.

## Architecture Diagram

```mermaid
flowchart TB
    subgraph FrontendLayer["Frontend"]
        AuthPages["Authentication Pages<br/>Login.jsx / Register.jsx"]

        AuthState["Authentication State<br/>authContext<br/>JWT Token<br/>Role-based Routing"]

        UserInterface["User Interface<br/>Home.jsx<br/>CategorySelect.jsx<br/>Quiz.jsx<br/>Result.jsx<br/>MyAttempts.jsx<br/>Leaderboard.jsx"]

        AdminInterface["Admin Interface<br/>QuestionList.jsx<br/>AddQuestion.jsx<br/>Add / Edit / Delete Questions<br/>Enable / Disable Questions<br/>Bulk Import Questions<br/>Duplicate Prevention"]

        QuizState["Quiz State<br/>quizContext"]

        ThemeState["Theme State<br/>themeContext"]

        API["api/api.js"]
    end

    AuthPages --> AuthState
    AuthState -->|"User role"| UserInterface
    AuthState -->|"Admin role"| AdminInterface

    UserInterface --> QuizState
    UserInterface --> ThemeState
    AdminInterface --> ThemeState

    AuthPages --> API
    UserInterface --> API
    AdminInterface --> API

    API -->|"REST API"| Server

    subgraph BackendLayer["Backend"]
        Server["server.js"]

        Routes["Routes<br/>auth.routes<br/>quiz.routes<br/>admin.routes"]

        Middleware["Middleware<br/>auth.middleware<br/>admin.middleware<br/>error.middleware"]

        Controllers["Controllers<br/>auth.controller<br/>quiz.controller<br/>admin.controller"]

        Envelope["utils/apiEnvelope.js<br/>{ success, data, error }"]

        Models["Models<br/>User<br/>Question<br/>Score"]
    end

    Server --> Routes
    Routes --> Middleware
    Middleware --> Controllers

    Controllers --> Envelope
    Controllers --> Models

    Models --> MongoDB[("MongoDB")]
```

---

# Validation and Security

The project includes:

- Zod validation for API requests
- JWT authentication
- Admin route protection
- Global error handling
- Unified JSON API response format

---

# Self-Hosted API Documentation

API documentation files are included in this repository.

- API contract: `docs/api-contract.md`
- Postman collection: `docs/api.postman_collection.json`

To use the Postman collection:

1. Open Postman
2. Click Import
3. Import `docs/api.postman_collection.json`
4. Start the backend server
5. Run the requests

Main API groups:

- `/api/auth`
- `/api/quiz`
- `/api/admin`

---

# Team Roles and Key Commits

| Team Member | Main Role | Key Commits |
|---|---|---|
| **Yuliang Chen (yche0066)** | Designed and implemented the **Quiz Flow & Leaderboard** subsystem, including categorised quiz retrieval, sequential gameplay flow, server-side scoring, answer locking, validation, leaderboard integration, and gameplay testing/documentation. | `583a17b` Implemented categorised quiz retrieval with shuffle and secure public-field projection.<br>`ecace54` Added server-side scoring, submission validation, duplicate prevention, and attempt persistence.<br>`8c0df91` Completed frontend gameplay flow, irreversible answer locking, leaderboard UI, and final subsystem integration. |
| **Zhouguang Li (zhli0854)** | Designed and implemented the Authentication & User History subsystem, including user registration, login, password hashing, JWT generation and verification, protected backend routes, frontend authentication state, protected routing, token persistence, and the user's quiz attempt history page. | `5b864cf` Added User model schema. `e2da679` Added auth controller for register and login. `181c9b6` Added auth routes and protection middleware.|
| **Yuzhu Xu (yuxu0218)** | Designed and implemented the **System Integration, Validation, and Robustness** subsystem, including frontend-backend integration, API consistency improvements, merge conflict resolution, global error handling, validation improvements, gameplay state consistency, UI redesign, and full integration testing/documentation. | `68b1fb9` Fixed merge conflicts, added unified frontend API handling, and added API contract documentation.<br>`23cddfc` Improved API robustness, validation consistency, and frontend/backend integration handling.<br>`b290cfe` Improved UI flow and user interaction consistency.<br>`51dc39c` Added unfinished quiz reminder and gameplay state validation.<br>`04fe6a1` Added README and integration documentation. |
| **Jieying Liu (jliu0655)** | Designed and implemented the **Admin Management** subsystem, including question creation, editing, deletion, active/inactive status toggling, bulk question import via JSON arrays with validation, question list pagination and layout optimisation, frontend-backend API integration, create/edit feedback messages, and duplicate-prevention logic for manual creation, editing, and bulk import workflows. | `065d03e` Added the Admin question list page, including edit/delete functions and active/inactive status toggling.<br>`c9c2445` Added the question creation page for manual question creation.<br>`4c53973` Implemented bulk question import functionality.<br>`2f640bb` Implemented duplicate prevention for manual question creation and bulk question import.<br>`662d5c5` Improved feedback messages for question creation and editing actions. |


# AI Usage Statement

During the completion of this group assignment, our team used ChatGPT as an auxiliary tool, mainly for proofreading and language polishing of the README and Individual Contribution Reflection documents, background image generation, Git commit message optimisation, and the organisation of some feature descriptions. AI was used only to support expression and documentation structure, and did not replace any group member’s work in core code development, system design, or functional testing.

The main project features, including the authentication system, quiz flow, leaderboard, user attempt history, admin question management, bulk import, active/inactive status toggling, and duplicate question detection, were independently implemented, debugged, and verified by group members according to their assigned responsibilities. All AI-assisted content was reviewed, modified, and confirmed by team members to ensure that it accurately reflects the actual project implementation and meets the course requirements.

We confirm that the final submitted work is the shared responsibility of all group members and complies with the course academic integrity requirements.