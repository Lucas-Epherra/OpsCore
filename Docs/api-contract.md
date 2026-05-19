# OpsCore API Contract

## Purpose

This document defines the minimum API contract required between the frontend and backend for the OpsCore MVP.

The goal is to align both teams around:

- Required resources.
- Endpoint names.
- Request body structure.
- Response body structure.
- Expected status codes.
- Data naming conventions.

This contract is not final. It should evolve as the backend implementation progresses.

---

## Current MVP Scope

The frontend needs backend support for:

1. Listing incidents.
2. Getting one incident by ID.
3. Creating a new incident report.
4. Updating the status of an incident.
5. Assigning a technician to an incident.
6. Closing an incident with a resolution note.
7. Listing available technicians.

Authentication, roles, permissions and advanced analytics are out of scope for the first integration unless the backend team already has them ready.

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

## Naming Conventions

The API should use JSON.

Recommended format:

- `camelCase` for JSON properties.
- ISO 8601 strings for dates.
- Stable string IDs.
- Lowercase enum values for backend-safe data.
- Human-readable labels can be handled by the frontend.

Example date:

```json
{
  "createdAt": "2026-05-19T10:30:00.000Z"
}
```

---

## Incident Model

Frontend expects an incident object with this shape:

```ts
type Incident = {
  id: string;
  title: string;
  description: string;
  area: IncidentArea;
  type: IncidentType;
  priority: IncidentPriority;
  status: IncidentStatus;
  reporterName: string;
  assignedTechnicianId?: string | null;
  assignedTechnicianName?: string | null;
  resolutionNote?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  resolvedAt?: string | null;
};
```

---

## Incident Enums

### IncidentPriority

```ts
type IncidentPriority = "low" | "medium" | "high" | "critical";
```

Recommended frontend labels:

```ts
const priorityLabels = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  critical: "Crítica"
};
```

### IncidentStatus

```ts
type IncidentStatus = "open" | "in_progress" | "resolved" | "closed";
```

Recommended frontend labels:

```ts
const statusLabels = {
  open: "Abierto",
  in_progress: "En progreso",
  resolved: "Resuelto",
  closed: "Cerrado"
};
```

### IncidentArea

Initial accepted values:

```ts
type IncidentArea =
  | "production"
  | "maintenance"
  | "quality"
  | "safety"
  | "logistics"
  | "warehouse";
```

Recommended frontend labels:

```ts
const areaLabels = {
  production: "Producción",
  maintenance: "Mantenimiento",
  quality: "Calidad",
  safety: "Seguridad",
  logistics: "Logística",
  warehouse: "Depósito"
};
```

### IncidentType

Initial accepted values:

```ts
type IncidentType =
  | "mechanical_failure"
  | "electrical_failure"
  | "quality_deviation"
  | "accident"
  | "near_miss"
  | "preventive_maintenance"
  | "operational_issue";
```

Recommended frontend labels:

```ts
const typeLabels = {
  mechanical_failure: "Falla mecánica",
  electrical_failure: "Falla eléctrica",
  quality_deviation: "Desvío de calidad",
  accident: "Accidente",
  near_miss: "Casi accidente",
  preventive_maintenance: "Mantenimiento preventivo",
  operational_issue: "Problema operativo"
};
```

---

# Endpoints

## 1. List incidents

```http
GET /incidents
```

### Query params

All query params are optional.

```txt
status=open
priority=high
area=production
type=mechanical_failure
assignedTechnicianId=tech-1
```

Example:

```http
GET /incidents?status=open&priority=high
```

### Success response

Status:

```http
200 OK
```

Body:

```json
[
  {
    "id": "incident-1",
    "title": "Falla en cinta transportadora",
    "description": "La cinta se detuvo durante la operación.",
    "area": "production",
    "type": "mechanical_failure",
    "priority": "high",
    "status": "open",
    "reporterName": "Operador Línea 1",
    "assignedTechnicianId": null,
    "assignedTechnicianName": null,
    "resolutionNote": null,
    "createdAt": "2026-05-19T10:30:00.000Z",
    "updatedAt": "2026-05-19T10:30:00.000Z",
    "resolvedAt": null
  }
]
```

---

## 2. Get incident by ID

```http
GET /incidents/:id
```

Example:

```http
GET /incidents/incident-1
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "id": "incident-1",
  "title": "Falla en cinta transportadora",
  "description": "La cinta se detuvo durante la operación.",
  "area": "production",
  "type": "mechanical_failure",
  "priority": "high",
  "status": "open",
  "reporterName": "Operador Línea 1",
  "assignedTechnicianId": null,
  "assignedTechnicianName": null,
  "resolutionNote": null,
  "createdAt": "2026-05-19T10:30:00.000Z",
  "updatedAt": "2026-05-19T10:30:00.000Z",
  "resolvedAt": null
}
```

### Error response

Status:

```http
404 Not Found
```

Body:

```json
{
  "message": "Incident not found"
}
```

---

## 3. Create incident

```http
POST /incidents
```

### Request body

```json
{
  "title": "Falla en motor principal",
  "description": "El motor principal dejó de responder durante el turno mañana.",
  "area": "production",
  "type": "mechanical_failure",
  "priority": "high",
  "reporterName": "Juan Pérez"
}
```

### Required fields

```txt
title
description
area
type
priority
reporterName
```

### Success response

Status:

```http
201 Created
```

Body:

```json
{
  "id": "incident-2",
  "title": "Falla en motor principal",
  "description": "El motor principal dejó de responder durante el turno mañana.",
  "area": "production",
  "type": "mechanical_failure",
  "priority": "high",
  "status": "open",
  "reporterName": "Juan Pérez",
  "assignedTechnicianId": null,
  "assignedTechnicianName": null,
  "resolutionNote": null,
  "createdAt": "2026-05-19T11:00:00.000Z",
  "updatedAt": "2026-05-19T11:00:00.000Z",
  "resolvedAt": null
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
    "title": "Title is required",
    "priority": "Priority must be one of: low, medium, high, critical"
  }
}
```

---

## 4. Update incident status

```http
PATCH /incidents/:id/status
```

Example:

```http
PATCH /incidents/incident-1/status
```

### Request body

```json
{
  "status": "in_progress"
}
```

### Accepted status values

```txt
open
in_progress
resolved
closed
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "id": "incident-1",
  "title": "Falla en cinta transportadora",
  "description": "La cinta se detuvo durante la operación.",
  "area": "production",
  "type": "mechanical_failure",
  "priority": "high",
  "status": "in_progress",
  "reporterName": "Operador Línea 1",
  "assignedTechnicianId": null,
  "assignedTechnicianName": null,
  "resolutionNote": null,
  "createdAt": "2026-05-19T10:30:00.000Z",
  "updatedAt": "2026-05-19T11:15:00.000Z",
  "resolvedAt": null
}
```

---

## 5. Assign technician

```http
PATCH /incidents/:id/assign
```

Example:

```http
PATCH /incidents/incident-1/assign
```

### Request body

```json
{
  "technicianId": "tech-1"
}
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "id": "incident-1",
  "title": "Falla en cinta transportadora",
  "description": "La cinta se detuvo durante la operación.",
  "area": "production",
  "type": "mechanical_failure",
  "priority": "high",
  "status": "in_progress",
  "reporterName": "Operador Línea 1",
  "assignedTechnicianId": "tech-1",
  "assignedTechnicianName": "Carlos Medina",
  "resolutionNote": null,
  "createdAt": "2026-05-19T10:30:00.000Z",
  "updatedAt": "2026-05-19T11:20:00.000Z",
  "resolvedAt": null
}
```

### Error response

Status:

```http
404 Not Found
```

Body:

```json
{
  "message": "Technician not found"
}
```

---

## 6. Close incident

```http
PATCH /incidents/:id/close
```

Example:

```http
PATCH /incidents/incident-1/close
```

### Request body

```json
{
  "resolutionNote": "Se reemplazó el rodamiento dañado y se verificó el funcionamiento de la cinta."
}
```

### Success response

Status:

```http
200 OK
```

Body:

```json
{
  "id": "incident-1",
  "title": "Falla en cinta transportadora",
  "description": "La cinta se detuvo durante la operación.",
  "area": "production",
  "type": "mechanical_failure",
  "priority": "high",
  "status": "closed",
  "reporterName": "Operador Línea 1",
  "assignedTechnicianId": "tech-1",
  "assignedTechnicianName": "Carlos Medina",
  "resolutionNote": "Se reemplazó el rodamiento dañado y se verificó el funcionamiento de la cinta.",
  "createdAt": "2026-05-19T10:30:00.000Z",
  "updatedAt": "2026-05-19T12:10:00.000Z",
  "resolvedAt": "2026-05-19T12:10:00.000Z"
}
```

---

## 7. List technicians

```http
GET /technicians
```

### Success response

Status:

```http
200 OK
```

Body:

```json
[
  {
    "id": "tech-1",
    "name": "Carlos Medina",
    "area": "maintenance",
    "available": true
  },
  {
    "id": "tech-2",
    "name": "María Gómez",
    "area": "quality",
    "available": true
  }
]
```

---

# Error Format

All API errors should follow this structure:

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
200 OK           Successful GET, PATCH
201 Created      Successful POST
400 Bad Request  Invalid request body or params
404 Not Found    Resource not found
500 Server Error Unexpected backend error
```

---

# Frontend Integration Notes

The frontend should not depend directly on mock data inside UI components.

Recommended frontend architecture:

```txt
components
  ↓
lib/api.js or lib/incidentStorage.js
  ↓
mock data, local route handlers or real backend API
```

This allows the frontend to continue working with mock data while the backend is not ready.

When the backend is available, the frontend should only need to replace the data access layer, not the UI components.

---

# Backend Notes

Backend should confirm:

- Final base URL.
- Final endpoint names.
- Final enum values.
- Whether IDs are strings or numbers.
- Whether dates are generated by the backend.
- Whether filtering is supported in `GET /incidents`.
- Whether technicians are a real model or temporary mock data.
- Whether authentication will be required for the MVP.

---

# Out of Scope for Initial Integration

The following features are not required for the first frontend-backend connection:

- Authentication.
- User roles.
- Permissions.
- Audit log.
- File attachments.
- Advanced analytics.
- Notifications.
- Real-time updates.
- Pagination.
- Search.
- Sorting.

These can be added later after the basic incident workflow is connected.

---

# Minimum Backend Deliverable

For the frontend to connect with the backend, the backend team should provide at least:

```txt
GET    /incidents
GET    /incidents/:id
POST   /incidents
PATCH  /incidents/:id/status
PATCH  /incidents/:id/assign
PATCH  /incidents/:id/close
GET    /technicians
```

With JSON responses following the structures defined in this document.

# Open Questions for Backend

Before implementation, the backend team should confirm:

1. Will the API use `camelCase` or `snake_case` in JSON responses?
2. Will incident IDs be strings, numbers or UUIDs?
3. Will technicians be a real database model for the MVP?
4. Should `resolved` and `closed` be separate statuses, or should the MVP use only one final status?
5. Will the backend expose these routes under `/api`, `/api/v1` or another prefix?
6. Will validation errors follow the proposed format?