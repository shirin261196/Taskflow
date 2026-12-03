# TaskFlow Project Handover

## 1. Product Overview

TaskFlow is a MERN stack SaaS task management application for authenticated users to manage projects, tasks, deadlines, and profile settings. It uses React/Vite/Tailwind on the frontend and Node.js/Express/Mongoose on the backend.

## 2. Architecture

```text
Browser
  -> React + Redux Toolkit
  -> Axios Bearer token requests
  -> Express REST API
  -> Mongoose models
  -> MongoDB Atlas
```

### Frontend

- Framework: React 19
- Build: Vite 8
- Styling: Tailwind CSS 3
- State: Redux Toolkit
- Routing: React Router 7
- HTTP: Axios
- Icons: Lucide React
- Entry: `client/src/main.jsx`
- Root routes: `client/src/App.jsx`

### Backend

- Runtime: Node.js
- Framework: Express 5
- Database: MongoDB with Mongoose 9
- Authentication: bcryptjs + JSON Web Token
- Entry: `server/server.js`
- MVC areas: `server/src/models`, `controllers`, `routes`, `middleware`, `utils`

## 3. Local Setup

### Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Required backend variables:

- `PORT`
- `NODE_ENV`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`

### Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Required frontend variable:

- `VITE_API_URL`

Never commit populated `.env` files. Use `.env.example` only for variable names/placeholders.

## 4. Key Frontend Files

- `client/src/App.jsx`: application routes and boot session hydration
- `client/src/store/store.js`: Redux store and unauthorized handler registration
- `client/src/store/slices/authSlice.js`: authentication state and thunks
- `client/src/api/axiosInstance.js`: Axios instance, token injection, and 401 handling
- `client/src/api/authApi.js`: authentication API calls
- `client/src/routes/ProtectedRoute.jsx`: authenticated route guard
- `client/src/routes/PublicRoute.jsx`: guest-only route guard
- `client/src/pages/LoginPage.jsx`: login workflow
- `client/src/pages/RegisterPage.jsx`: registration workflow
- `client/src/context/ToastContext.jsx`: toast notifications
- `client/src/components/ui/`: reusable UI primitives

## 5. Key Backend Files

- `server/server.js`: Express bootstrap, CORS, routes, and health endpoint
- `server/src/config/db.js`: MongoDB connection
- `server/src/models/User.js`: user schema and bcrypt hook
- `server/src/models/Project.js`: project schema
- `server/src/models/Task.js`: task schema
- `server/src/middleware/authMiddleware.js`: JWT verification
- `server/src/middleware/validateMiddleware.js`: request validation
- `server/src/middleware/errorMiddleware.js`: not-found and centralized errors
- `server/src/utils/generateToken.js`: JWT creation

## 6. REST API

### Health

- `GET /api/health`

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` protected
- `PUT /api/auth/profile` protected

Example register payload:

```json
{
  "name": "Alex Morgan",
  "email": "alex@company.com",
  "password": "secure-password"
}
```

Authentication responses return:

```json
{
  "success": true,
  "data": {
    "user": {},
    "token": "<jwt>"
  }
}
```

Send protected requests with:

```text
Authorization: Bearer <jwt>
```

### Projects

- `GET /api/projects`
- `GET /api/projects/:id`
- `POST /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`

Supported project list query parameters:

- `search`
- `status=active|completed|archived`

Project payload:

```json
{
  "name": "Website Redesign",
  "description": "Launch the new marketing site",
  "color": "#4F46E5",
  "status": "active"
}
```

### Tasks

- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/status`
- `DELETE /api/tasks/:id`

Supported task list query parameters:

- `search`
- `status=todo|in_progress|completed`
- `priority=low|medium|high`
- `project=<projectId>`
- `sortBy=dueDate|createdAt`
- `order=asc|desc`

Task payload:

```json
{
  "project": "<projectId>",
  "title": "Create wireframes",
  "description": "Prepare the initial dashboard concepts",
  "status": "todo",
  "priority": "high",
  "dueDate": "2026-12-15"
}
```

### Dashboard

- `GET /api/dashboard/stats` protected

Returns counts, completion rate, recent tasks, upcoming deadlines, and project progress.

## 7. Data Model Summary

### User

- name
- email, unique and lowercase
- bcrypt password, excluded from normal queries
- jobTitle
- timestamps

### Project

- user owner reference
- name
- description
- color
- status: active, completed, archived
- timestamps

### Task

- user owner reference
- project reference
- title
- description
- status: todo, in_progress, completed
- priority: low, medium, high
- dueDate
- timestamps

## 8. Authorization Rules

- Every project and task is owned by a User.
- All project/task queries must remain scoped to `req.user._id`.
- Tasks can only reference projects owned by the same authenticated user.
- Deleting a project removes associated tasks for that owner.
- Authentication middleware validates JWT signatures and verifies that the user still exists.

## 9. Development Roadmap

### Phase 5: Frontend UI

- Full landing page and public header.
- Desktop/mobile application shell.
- Dashboard page.
- Projects page.
- Tasks page.
- Profile/settings page.
- Shared Modal, Select, Badge, Card, EmptyState, and chart components.

### Phase 6: API and Redux

- Project/task/dashboard API modules.
- Project/task/dashboard state slices.
- CRUD workflows and refetch behavior.
- Loading, success, validation, and error handling.
- Improve expired-session behavior.

### Phase 7: Responsive Polish

- Responsive sidebar/mobile navigation.
- Mobile forms and task/project cards.
- Charts and dashboard visual hierarchy.
- Accessibility and cross-browser verification.

### Phase 8: Testing and Security

- Unit and integration tests for backend authentication and CRUD.
- Frontend route and interaction tests.
- Authorization and ownership tests.
- Dependency and security review.
- Production input validation review.

### Phase 9: Deployment

- Dedicated GitHub repository and clean commit history.
- MongoDB Atlas database/network configuration.
- Render backend with secure environment variables.
- Vercel frontend with `VITE_API_URL`.
- Production CORS origin.
- Build and smoke testing after deployment.

## 10. Deployment Notes

- Backend: Render Web Service, start command `npm start`, root directory `server`.
- Frontend: Vercel project, root directory `client`, build command `npm run build`, output `dist`.
- Set `CLIENT_URL` to the exact deployed Vercel origin.
- Set `VITE_API_URL` to the deployed Render API URL plus `/api`.
- Use a cryptographically strong JWT secret and a least-privilege MongoDB Atlas user.
- Configure MongoDB Atlas network access only as required by the deployment provider.
- Never commit `.env`, `.env.local`, credentials, JWT secrets, or database URIs.

## 11. Handover Status

- Phases 1–4: substantially complete.
- Phase 5: authentication and starter UI components complete; application shell and data pages remain.
- Phase 6: authentication complete; project/task/dashboard integration remains.
- Phases 7–9: pending, with responsive shell and deployment work yet to begin.
