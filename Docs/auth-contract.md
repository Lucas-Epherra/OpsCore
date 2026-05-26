# OpsCore Auth API Contract

## Purpose

This document defines the current authentication contract between the OpsCore frontend and backend.

The MVP already uses real authentication through the Django REST Framework backend deployed on Render. The strategy is based on backend-managed HttpOnly cookies.

---

## Current MVP Scope

The authentication layer currently supports:

1. Logging in a registered user.
2. Setting backend-managed HttpOnly cookies.
3. Getting the currently authenticated user.
4. Logging out a user.
5. Identifying the user's role.
6. Protecting private frontend routes.
7. Rendering role-based navigation and page access.

Out of scope for the current MVP:

- Public user registration.
- Password reset.
- Email verification.
- Two-factor authentication.
- User profile editing.
- Admin user management UI.

---

## Base URL

Production backend API:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Frontend environment variable:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

---

## Auth Strategy

OpsCore uses **HttpOnly cookie authentication**.

The backend:

- Validates credentials.
- Sets authentication cookies.
- Invalidates the session on logout.
- Protects private API endpoints with backend permissions.
- Returns the current user through `/api/auth/me/`.

The frontend:

- Uses `credentials: "include"` in authenticated requests.
- Does not store access tokens in `localStorage`.
- Does not store refresh tokens in `localStorage`.
- Does not send `Authorization: Bearer`.
- Calls `GET /api/auth/me/` to validate session state.
- Stores only non-sensitive user data for UI rendering when needed.

---

## Cookie Requirements

For production cross-origin authentication, backend must support:

```txt
CORS_ALLOW_CREDENTIALS = True
```

The production frontend origin must be allowed in CORS.

Cookies should be:

```txt
HttpOnly
Secure
SameSite=None
```

when running cross-site between Vercel and Render.

If CSRF protection is enabled, the production frontend origin must also be added to trusted CSRF origins.

---

## User Model

Frontend expects the authenticated user to include at least:

```ts
type AuthUser = {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  area?: string | number | null;
  raw?: unknown;
};
```

Backend may return Spanish field names. The frontend normalizes the response in `frontend/src/lib/authApi.js`.

Expected backend fields may include:

```txt
id
nombre
email
rol
area
area_nombre
```

---

## User Roles

Current expected roles:

```txt
operador
supervisor
tecnico
manager
admin
```

Frontend labels:

```txt
Operador
Supervisor
Técnico
Manager
Admin
```

### Role Responsibilities

```txt
operador
- Can create incident reports.
- Can view allowed incident data according to backend rules.

supervisor
- Can view incidents.
- Can assign technicians.
- Can view reports.

tecnico
- Can view incidents relevant to their role.
- Can resolve assigned incidents.

manager
- Can view dashboard and reports.
- Can assign technicians if backend allows manager assignment.

admin
- Can access extended or full functionality depending on backend rules.
```

Backend remains the source of truth for permissions.

---

# Endpoints

## 1. Login

```http
POST /api/auth/login/
```

### Request body

```json
{
  "email": "operador@opscore.com",
  "password": "password"
}
```

### Required fields

```txt
email
password
```

### Expected success behavior

Status:

```http
200 OK
```

Backend should:

- Validate credentials.
- Set HttpOnly session/auth cookies.
- Return user data or allow immediate validation through `/api/auth/me/`.

Frontend should:

1. Submit login request with `credentials: "include"`.
2. Call `GET /api/auth/me/`.
3. Store only non-sensitive user data for UI.
4. Redirect to `/dashboard`.

### Invalid credentials response

Expected status:

```http
401 Unauthorized
```

or:

```http
400 Bad Request
```

Expected body may include:

```json
{
  "detail": "Invalid credentials"
}
```

or:

```json
{
  "message": "Invalid email or password"
}
```

Frontend should extract a readable message from `detail`, `message`, or field errors.

---

## 2. Current authenticated user

```http
GET /api/auth/me/
```

This endpoint validates whether there is an active session.

Required for:

- Keeping the user logged in after page refresh.
- Protecting private routes.
- Showing role-based UI.
- Redirecting unauthenticated users to `/`.

Frontend request:

```js
fetch(`${API_URL}/auth/me/`, {
  credentials: "include"
});
```

### Success response

Status:

```http
200 OK
```

Example response:

```json
{
  "id": 1,
  "nombre": "Operador",
  "email": "operador@opscore.com",
  "rol": "operador",
  "area": 5,
  "area_nombre": "Producción"
}
```

### Unauthenticated response

Status:

```http
401 Unauthorized
```

or:

```http
403 Forbidden
```

depending on backend behavior.

---

## 3. Logout

```http
POST /api/auth/logout/
```

This endpoint invalidates the current session.

Frontend request:

```js
fetch(`${API_URL}/auth/logout/`, {
  method: "POST",
  credentials: "include"
});
```

Expected success response:

```http
200 OK
```

Frontend should then:

- Clear non-sensitive cached user data.
- Redirect to `/`.
- Prevent access to private routes.

---

## 4. Token refresh

```http
POST /api/auth/token/refresh/
```

This endpoint exists for backend session/token refresh behavior if needed.

Frontend should not manually store refresh tokens. Any refresh logic must preserve the HttpOnly cookie strategy.

---

# Protected Routes

Frontend protected routes:

```txt
/dashboard
/incidents
/incidents/new
/incidents/[id]
/reports
```

Public routes:

```txt
/
```

Expected behavior:

- Without valid session: redirect to `/`.
- With valid session: allow access.
- With valid session but disallowed role: show access-not-available UI or rely on backend `403`.

Frontend protection improves UX but is not security by itself. Backend must protect private API endpoints.

---

# Role-Based UI Access

Expected UI access:

| Feature | operador | supervisor | tecnico | manager | admin |
|---|---:|---:|---:|---:|---:|
| View dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| View incidents | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create incident | ✅ | ❌ | ❌ | ❌ | ✅ |
| Assign technician | ❌ | ✅ | ❌ | ✅ | ✅ |
| Resolve incident | ❌ | ❌ | ✅ | Depends backend | Depends backend |
| View reports | ❌ | ✅ | ❌ | ✅ | ✅ |

Backend authorization remains the source of truth.

---

# Error Format

DRF may return errors in different shapes.

Common examples:

```json
{
  "detail": "Usted no tiene permiso para realizar esta acción."
}
```

```json
{
  "email": ["Este campo es obligatorio."]
}
```

Frontend should extract messages from:

```txt
detail
message
first validation field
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

Relevant frontend files:

```txt
frontend/src/lib/authApi.js
frontend/src/lib/authStorage.js
frontend/src/hooks/useAuthSession.js
frontend/src/components/auth/LoginForm.jsx
frontend/src/components/auth/AuthRouteGuard.jsx
frontend/src/components/auth/AuthHomeRedirect.jsx
frontend/src/components/auth/RoleAccessGuard.jsx
frontend/src/components/auth/LogoutButton.jsx
frontend/src/components/auth/AuthSessionBadge.jsx
```

Current behavior:

- Login form sends credentials to the real backend.
- Session is validated with `/api/auth/me/`.
- Logout calls `/api/auth/logout/`.
- Routes are guarded.
- Sidebar navigation is filtered by role.
- Non-sensitive user data may be cached for UI only.
- Tokens are not stored in frontend storage.

---

# QA Checks

Validate in DevTools:

### Network

```txt
POST /api/auth/login/     200
GET  /api/auth/me/        200 after login
POST /api/auth/logout/    200 or expected backend success
```

### Application → Local Storage

- No `access`.
- No `refresh`.
- No JWTs.
- `opscore-auth-session`, if present, contains only non-sensitive user UI data.

### Application → Cookies

- Backend session cookies exist after login.
- Cookies are HttpOnly.
- Cookies are Secure in production.
- Cookies use SameSite=None in production.
- Cookies are cleared or invalidated after logout.

---

# Open Items

The following items may still need final backend/product confirmation:

1. Final CORS origins for Vercel Preview and Production domains.
2. Final CSRF configuration if CSRF is enabled.
3. Final production test users for all roles.
4. Whether manager/admin can resolve incidents or only supervise.
5. Final incident visibility by role and area.
6. Whether technicians can only resolve assigned incidents.

---

# Minimum Auth Contract for Current MVP

The MVP requires:

```txt
POST /api/auth/login/
POST /api/auth/logout/
GET  /api/auth/me/
```

and, if backend session refresh is needed:

```txt
POST /api/auth/token/refresh/
```

All authenticated requests must support cookies with `credentials: "include"`.
