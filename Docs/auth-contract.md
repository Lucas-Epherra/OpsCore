# OpsCore Auth Contract

## Purpose

This document defines the authentication and role-access contract for the OpsCore MVP.

OpsCore uses real authentication through the Django REST Framework backend deployed on Render. In production, browser requests go through the Next.js same-origin proxy to keep the cookie-based session stable on desktop and mobile browsers.

---

## Current MVP Scope

Authentication currently supports:

- Login for registered users.
- Backend-managed HttpOnly cookies.
- Current-user session validation.
- Logout.
- Role identification.
- Private route protection.
- Role-based redirects.
- Role-based navigation on desktop and mobile.
- Role-based UI guards for operational actions.

Out of scope for the MVP:

- Public registration.
- Password reset.
- Email verification.
- Two-factor authentication.
- User profile editing.
- Admin user management UI.

---

## API Access Strategy

Browser-facing API base:

```env
NEXT_PUBLIC_API_URL=/api/backend
```

Server-side backend target:

```env
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Production request flow:

```txt
Browser
→ Vercel frontend domain
→ /api/backend/*
→ Next.js Route Handler
→ Render Django API
```

The browser must not call Render directly in production.

---

## Authentication Strategy

OpsCore uses backend-managed **HttpOnly cookie authentication**.

Frontend responsibilities:

- Send auth requests to `/api/backend/*`.
- Use `credentials: "include"`.
- Validate the session with `GET /api/backend/auth/me`.
- Cache only non-sensitive user data for UI rendering.
- Never store access or refresh tokens in `localStorage`.
- Never send `Authorization: Bearer` from the browser.

Backend responsibilities:

- Validate credentials.
- Set HttpOnly cookies.
- Invalidate cookies/session on logout.
- Protect private endpoints.
- Return the authenticated user through `/api/auth/me/`.

---

## Cookie Requirements

Expected production cookie behavior:

```txt
HttpOnly
Secure
Same-origin compatible through the Next.js proxy
```

The proxy strips backend `Domain` attributes from `Set-Cookie` so cookies are stored under the frontend domain.

---

## Auth User Shape

The frontend expects the authenticated user to normalize to:

```ts
type AuthUser = {
  id: string | number;
  name: string;
  email: string;
  role: "operador" | "supervisor" | "tecnico" | "manager" | "admin";
  area?: string | number | null;
  raw?: unknown;
};
```

The backend may return Spanish field names such as:

```txt
id
nombre
email
rol
area
area_nombre
```

Normalization lives in:

```txt
frontend/src/lib/authApi.js
```

---

## Roles

Current expected role values:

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

---

## Role-Based Redirects

After login or when visiting `/` with an active session:

| Role | Redirect |
| --- | --- |
| operador | `/incidents/new` |
| supervisor | `/incidents` |
| tecnico | `/incidents` |
| manager | `/dashboard` |
| admin | `/dashboard` |

Redirect logic lives in:

```txt
frontend/src/lib/rolePermissions.js
frontend/src/components/auth/LoginForm.jsx
frontend/src/components/auth/AuthHomeRedirect.jsx
```

---

## Route Access

| Route | operador | supervisor | tecnico | manager | admin |
| --- | :---: | :---: | :---: | :---: | :---: |
| `/dashboard` | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/incidents` | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/incidents/new` | ✅ | ❌ | ❌ | ❌ | ✅ |
| `/incidents/[id]` | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/reports` | ❌ | ❌ | ❌ | ✅ | ✅ |

Route guards are frontend protection. Backend authorization remains the source of truth.

---

## Feature Access

| Feature | operador | supervisor | tecnico | manager | admin |
| --- | :---: | :---: | :---: | :---: | :---: |
| Create incident | ✅ | ❌ | ❌ | ❌ | ✅ |
| View incident list | ❌ | ✅ | ✅ assigned only | ✅ | ✅ |
| View incident detail | ❌ | ✅ | ✅ assigned only | ✅ read-only | ✅ |
| Assign technician | ❌ | ✅ | ❌ | ❌ | ✅ |
| Resolve incident | ❌ | ❌ | ✅ assigned only | ❌ | ✅ |
| View dashboard | ❌ | ✅ | ✅ | ✅ | ✅ |
| View reports | ❌ | ❌ | ❌ | ✅ | ✅ |

Notes:

- Technician visibility is filtered in frontend by assigned incident.
- Real authorization must also be enforced by backend.
- Manager is treated as read-only for operational incidents in the current MVP.

---

## Endpoints

### Login

Browser-facing endpoint:

```http
POST /api/backend/auth/login
```

Backend target:

```http
POST /api/auth/login/
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Expected behavior:

- Backend validates credentials.
- Backend sets HttpOnly cookies.
- Frontend validates the session with `/api/backend/auth/me`.
- Frontend redirects according to role.

---

### Current Authenticated User

Browser-facing endpoint:

```http
GET /api/backend/auth/me
```

Backend target:

```http
GET /api/auth/me/
```

Used for:

- Session persistence after refresh.
- Private route protection.
- Role-based redirects.
- Role-based navigation.
- Auth badge rendering.

Expected unauthenticated response:

```txt
401 Unauthorized
```

or

```txt
403 Forbidden
```

---

### Logout

Browser-facing endpoint:

```http
POST /api/backend/auth/logout
```

Backend target:

```http
POST /api/auth/logout/
```

Expected behavior:

- Backend invalidates session/cookies.
- Frontend clears non-sensitive cached user data.
- User is redirected to `/`.

---

## Frontend Integration Files

```txt
frontend/src/app/api/backend/[...path]/route.js
frontend/src/lib/authApi.js
frontend/src/lib/authStorage.js
frontend/src/lib/rolePermissions.js
frontend/src/hooks/useAuthSession.js
frontend/src/components/auth/LoginForm.jsx
frontend/src/components/auth/AuthHomeRedirect.jsx
frontend/src/components/auth/AuthRouteGuard.jsx
frontend/src/components/auth/RoleAccessGuard.jsx
frontend/src/components/auth/LogoutButton.jsx
frontend/src/components/auth/AuthSessionBadge.jsx
frontend/src/components/layout/Sidebar.jsx
frontend/src/components/layout/Navbar.jsx
frontend/src/components/layout/MobileNavigation.jsx
```

---

## QA Checks

### Network

Validate:

```txt
POST /api/backend/auth/login     200
GET  /api/backend/auth/me        200 after login
POST /api/backend/auth/logout    200 or expected backend success
```

The browser should not call Render directly.

### Local Storage

Validate:

- No `access`.
- No `refresh`.
- No JWTs.
- Any cached auth session contains only non-sensitive user UI data.

### Cookies

Validate:

- Session cookies exist after login.
- Cookies are HttpOnly.
- Cookies are cleared or invalidated after logout.

### Redirects

Validate:

```txt
operador   → /incidents/new
supervisor → /incidents
tecnico    → /incidents
manager    → /dashboard
```

### Navigation

Validate desktop and mobile:

```txt
Operador: Reportar incidente only
Supervisor: Dashboard + Incidents
Técnico: Dashboard + Incidents
Manager: Dashboard + Incidents + Reports
```

---

## Open Items

The following items remain backend/product-level confirmations:

1. Enforce technician incident visibility in backend, not only frontend.
2. Enforce manager read-only behavior in backend.
3. Confirm whether admin will exist in production.
4. Define final area-based visibility rules, if needed.
5. Decide whether auth should support password reset after MVP.
