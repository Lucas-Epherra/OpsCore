# OpsCore Auth API Contract

## Purpose

This document defines the current authentication contract between the OpsCore frontend and backend.

The MVP uses real authentication through the Django REST Framework backend deployed on Render. In production, browser requests go through a Next.js same-origin proxy to avoid mobile cross-site cookie issues.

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
8. Mobile/desktop login through the production Vercel URL.

Out of scope for the current MVP:

- Public user registration.
- Password reset.
- Email verification.
- Two-factor authentication.
- User profile editing.
- Admin user management UI.

---

## API Access Strategy

### Browser-facing base URL

```env
NEXT_PUBLIC_API_URL=/api/backend
```

Browser requests must go to the same-origin Next.js proxy:

```txt
/api/backend/*
```

### Server-side backend target

```env
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

The proxy forwards requests from Vercel to Render server-side.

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

- Calls the same-origin proxy at `/api/backend/*`.
- Uses `credentials: "include"` in authenticated requests.
- Does not store access tokens in `localStorage`.
- Does not store refresh tokens in `localStorage`.
- Does not send `Authorization: Bearer`.
- Calls `/api/backend/auth/me` to validate session state.
- Stores only non-sensitive user data for UI rendering when needed.

---

## Why the Proxy Exists

Direct browser requests from Vercel to Render caused mobile authentication issues because cookies were cross-site.

The proxy fixes the production flow:

```txt
Browser
→ Vercel frontend domain
→ /api/backend/*
→ Next.js route handler
→ Render Django API
```

This is required for reliable login in:

- Mobile browsers.
- Safari iOS.
- Chrome iOS.
- Embedded browsers such as WhatsApp WebView.

---

## Cookie Requirements

The browser should receive session cookies from the same Vercel origin through the proxy response.

Backend still needs to support authenticated cookie sessions.

Production cookie expectations:

```txt
HttpOnly
Secure
SameSite compatible with the proxy flow
```

The proxy strips backend `Domain` attributes from `Set-Cookie` so cookies are stored under the current frontend domain.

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

---

# Endpoints

## 1. Login

Browser-facing endpoint:

```http
POST /api/backend/auth/login
```

Backend target:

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
2. Call `/api/backend/auth/me`.
3. Store only non-sensitive user data for UI.
4. Redirect to `/dashboard`.

---

## 2. Current authenticated user

Browser-facing endpoint:

```http
GET /api/backend/auth/me
```

Backend target:

```http
GET /api/auth/me/
```

This endpoint validates whether there is an active session.

Required for:

- Keeping the user logged in after page refresh.
- Protecting private routes.
- Showing role-based UI.
- Redirecting unauthenticated users to `/`.

---

## 3. Logout

Browser-facing endpoint:

```http
POST /api/backend/auth/logout
```

Backend target:

```http
POST /api/auth/logout/
```

Expected behavior:

- Backend invalidates the session/cookies.
- Frontend clears non-sensitive cached user data.
- User is redirected to `/`.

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

Expected behavior:

- Without valid session: redirect to `/`.
- With valid session: allow access.
- With valid session but disallowed role: show access-not-available UI or rely on backend `403`.

Backend authorization remains the source of truth.

---

# Role-Based UI Access

| Feature | operador | supervisor | tecnico | manager | admin |
|---|---:|---:|---:|---:|---:|
| View dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| View incidents | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create incident | ✅ | ❌ | ❌ | ❌ | ✅ |
| Assign technician | ❌ | ✅ | ❌ | ✅ | ✅ |
| Resolve incident | ❌ | ❌ | ✅ | Depends backend | Depends backend |
| View reports | ❌ | ✅ | ❌ | ✅ | ✅ |

---

# Frontend Integration Notes

Relevant frontend files:

```txt
frontend/src/app/api/backend/[...path]/route.js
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

- Login form sends credentials to the internal Next proxy.
- The proxy forwards the request to Django on Render.
- Session is validated with `/api/backend/auth/me`.
- Logout calls `/api/backend/auth/logout`.
- Routes are guarded.
- Sidebar is shown on desktop.
- Mobile/tablet navigation is handled by a hamburger drawer.
- Non-sensitive user data may be cached for UI only.
- Tokens are not stored in frontend storage.

---

# QA Checks

Validate in DevTools:

### Network

```txt
POST /api/backend/auth/login     200
GET  /api/backend/auth/me        200 after login
POST /api/backend/auth/logout    200 or expected backend success
```

The browser should not call Render directly.

### Application → Local Storage

- No `access`.
- No `refresh`.
- No JWTs.
- `opscore-auth-session`, if present, contains only non-sensitive user UI data.

### Application → Cookies

- Session cookies exist after login.
- Cookies are HttpOnly.
- Cookies are cleared or invalidated after logout.

---

# Open Items

The following items may still need final backend/product confirmation:

1. Final production test users for all roles.
2. Whether manager/admin can resolve incidents or only supervise.
3. Final incident visibility by role and area.
4. Whether technicians can only resolve assigned incidents.
