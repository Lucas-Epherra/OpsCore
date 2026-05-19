# OpsCore Auth API Contract

## Purpose

This document defines the minimum authentication contract required between the frontend and backend for the OpsCore MVP.

The goal is to align both teams around:

- Login endpoint.
- Session validation endpoint.
- Logout endpoint.
- User response structure.
- Role names.
- Error response format.
- Authentication strategy.

This contract is not final. Backend should review and confirm the final implementation details before frontend integration.

---

## Current MVP Scope

The frontend needs backend support for:

1. Logging in a user.
2. Getting the currently authenticated user.
3. Logging out a user.
4. Identifying the user's role.
5. Protecting private routes.

Advanced permissions, password recovery, user registration and admin user management are out of scope for the first authentication integration unless backend already has them ready.

---

## Base URL

Pending backend confirmation.

Recommended local backend URL:

```txt
http://localhost:8000/api
```

Recommended frontend environment variable:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

---

## Recommended Auth Strategy

For the MVP, backend should confirm one of these strategies:

### Option A — HttpOnly Cookie Session

Recommended for web apps.

The backend stores the session/token in an HttpOnly cookie.

Frontend does not manually store tokens.

Frontend requests should use credentials:

```js
fetch(url, {
  credentials: "include"
});
```

Benefits:

- Safer than storing tokens in localStorage.
- Frontend does not manually manage tokens.
- Better fit for browser-based authentication.

### Option B — JWT Token

Backend returns an access token in the login response.

Frontend must know:

- Where to store the token.
- How long the token is valid.
- Whether refresh tokens exist.
- How to refresh the session.
- How to invalidate the token on logout.

This option needs more frontend decisions and more security care.

---

## Recommended MVP Decision

For the first integration, frontend recommends:

```txt
HttpOnly cookie session
```

If backend cannot implement cookies, then backend should explicitly confirm JWT behavior before frontend starts integration.

---

## User Model

Frontend expects the authenticated user object with this shape:

```ts
type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string | null;
  updatedAt?: string | null;
};
```

---

## User Roles

Initial accepted roles:

```ts
type UserRole = "operator" | "supervisor" | "manager" | "admin";
```

Recommended frontend labels:

```ts
const userRoleLabels = {
  operator: "Operador",
  supervisor: "Supervisor",
  manager: "Gerente de planta",
  admin: "Administrador"
};
```

### Role Responsibilities

```txt
operator
- Can create incident reports.
- Can view own or general incident list depending on backend permissions.

supervisor
- Can view incidents.
- Can assign technicians.
- Can update incident status.

manager
- Can view dashboard and reports.
- Can analyze operational metrics.

admin
- Can access all core features.
- Can manage users later if that feature is added.
```

For the MVP, backend should confirm whether roles are enforced or only returned as metadata.

---

# Endpoints

## 1. Login

```http
POST /auth/login
```

### Request body

```json
{
  "email": "operator@opscore.com",
  "password": "password123"
}
```

### Required fields

```txt
email
password
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "message": "Login successful",
  "user": {
    "id": "user-1",
    "name": "Juan Pérez",
    "email": "operator@opscore.com",
    "role": "operator",
    "createdAt": "2026-05-19T10:30:00.000Z",
    "updatedAt": "2026-05-19T10:30:00.000Z"
  }
}
```

### Success response with JWT, only if backend chooses JWT

If backend chooses JWT instead of HttpOnly cookies, response should include:

```json
{
  "message": "Login successful",
  "accessToken": "jwt-access-token",
  "refreshToken": "jwt-refresh-token",
  "user": {
    "id": "user-1",
    "name": "Juan Pérez",
    "email": "operator@opscore.com",
    "role": "operator",
    "createdAt": "2026-05-19T10:30:00.000Z",
    "updatedAt": "2026-05-19T10:30:00.000Z"
  }
}
```

Backend should confirm:

- Whether `refreshToken` exists.
- Token expiration time.
- Refresh endpoint.
- Storage strategy expected by frontend.

### Invalid credentials response

Status:

```http
401 Unauthorized
```

Body:

```json
{
  "message": "Invalid email or password"
}
```

### Validation error response

Status:

```http
400 Bad Request
```

Body:

```json
{
  "message": "Validation error",
  "errors": {
    "email": "Email is required",
    "password": "Password is required"
  }
}
```

---

## 2. Get current authenticated user

```http
GET /auth/me
```

This endpoint allows the frontend to know if there is an active session.

It is required for:

- Keeping the user logged in after page refresh.
- Protecting private routes.
- Showing role-based UI.
- Redirecting unauthenticated users to `/login`.

### Request with cookie session

Frontend request:

```js
fetch(`${API_URL}/auth/me`, {
  credentials: "include"
});
```

### Request with JWT

Frontend request:

```http
Authorization: Bearer jwt-access-token
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "user": {
    "id": "user-1",
    "name": "Juan Pérez",
    "email": "operator@opscore.com",
    "role": "operator",
    "createdAt": "2026-05-19T10:30:00.000Z",
    "updatedAt": "2026-05-19T10:30:00.000Z"
  }
}
```

### Unauthenticated response

Status:

```http
401 Unauthorized
```

Body:

```json
{
  "message": "Unauthenticated"
}
```

---

## 3. Logout

```http
POST /auth/logout
```

This endpoint should invalidate the current session.

### Request with cookie session

Frontend request:

```js
fetch(`${API_URL}/auth/logout`, {
  method: "POST",
  credentials: "include"
});
```

### Request with JWT

Frontend request:

```http
Authorization: Bearer jwt-access-token
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "message": "Logout successful"
}
```

### Unauthenticated response

Status:

```http
401 Unauthorized
```

Body:

```json
{
  "message": "Unauthenticated"
}
```

---

# Protected Routes

The frontend expects these routes to be protected after real auth integration:

```txt
/dashboard
/incidents
/incidents/new
/incidents/:id
/reports
```

Public routes:

```txt
/
/login
```

Backend should confirm whether route protection is handled only by frontend or also enforced by API permissions.

Frontend route protection is not enough for security. Backend must also protect private API endpoints.

---

# Permission Matrix

Initial recommended permissions:

| Feature | operator | supervisor | manager | admin |
|---|---:|---:|---:|---:|
| View dashboard | ✅ | ✅ | ✅ | ✅ |
| View incidents | ✅ | ✅ | ✅ | ✅ |
| Create incident | ✅ | ✅ | ✅ | ✅ |
| Assign technician | ❌ | ✅ | ❌ | ✅ |
| Close incident | ❌ | ✅ | ❌ | ✅ |
| View reports | ❌ | ✅ | ✅ | ✅ |
| Manage users | ❌ | ❌ | ❌ | ✅ |

Backend should confirm if this matrix will be enforced in the MVP.

---

# Error Format

All auth API errors should follow this structure:

```json
{
  "message": "Human readable error message"
}
```

For validation errors:

```json
{
  "message": "Validation error",
  "errors": {
    "fieldName": "Error description"
  }
}
```

---

# Expected HTTP Status Codes

```txt
200 OK              Successful login, me, logout
400 Bad Request     Invalid request body or validation error
401 Unauthorized    Invalid credentials or missing session
403 Forbidden       Authenticated but without enough permissions
500 Server Error    Unexpected backend error
```

---

# Frontend Integration Notes

The current frontend has a visual login screen only.

Current behavior:

- `/login` exists.
- Login form validates fields.
- No real session is created.
- No token is stored.
- No route protection is implemented.
- No backend auth endpoint is connected yet.

Real authentication integration should only start after backend confirms:

- Auth strategy.
- Endpoint paths.
- Request body.
- Response body.
- User object shape.
- Role names.
- Error format.
- Route/API permission rules.

---

# Backend Notes

Backend should confirm:

- Final auth base URL.
- Whether auth endpoints are under `/auth`, `/api/auth`, `/api/v1/auth` or another prefix.
- Whether authentication uses HttpOnly cookies, JWT or sessions.
- Whether CORS credentials are enabled if using cookies.
- Whether CSRF protection is required.
- Whether `GET /auth/me` is available.
- Whether logout invalidates the session server-side.
- Whether roles are implemented in the database.
- Whether route permissions are enforced in the backend.

---

# Open Questions for Backend

Before frontend integration, backend should answer:

1. Will authentication use HttpOnly cookies, JWT or Django sessions?
2. What is the final login endpoint?
3. What request body does login expect?
4. What does login return on success?
5. What does login return on invalid credentials?
6. Is `GET /auth/me` available?
7. Is `POST /auth/logout` available?
8. What user roles exist?
9. Are roles enforced by backend permissions?
10. Which API endpoints require authentication?
11. Which frontend routes should be protected?
12. Does backend require CSRF token handling?
13. Does backend allow CORS credentials from the frontend URL?
14. Are passwords handled only by backend?
15. Will there be test users for frontend integration?

---

# Out of Scope for Initial Auth Integration

The following features are not required for the first authentication integration:

- User registration.
- Password reset.
- Email verification.
- Two-factor authentication.
- Admin user management UI.
- User profile editing.
- Refresh token rotation, unless backend chooses JWT.
- Fine-grained permissions beyond the initial role matrix.

These can be added later after the basic login/logout/session flow works.

---

# Minimum Backend Deliverable

For the frontend to connect the login screen with real authentication, backend should provide at least:

```txt
POST /auth/login
GET  /auth/me
POST /auth/logout
```

With JSON responses following the structures defined in this document.

Backend should also provide at least one test user for each available role, or at minimum one test user for the first integration.