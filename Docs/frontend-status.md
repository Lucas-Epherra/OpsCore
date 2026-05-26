# OpsCore — Frontend Status

## Resumen

OpsCore es una web app MVP para gestión de incidentes operativos.

El frontend ya se encuentra integrado con el backend real Django REST Framework desplegado en Render.

El flujo principal del MVP está operativo:

1. Usuario inicia sesión.
2. Operador crea incidente.
3. Incidente aparece en listado y detalle.
4. Supervisor o manager asigna técnico.
5. Técnico resuelve/cierra incidente.
6. El estado final persiste en backend.
7. Dashboard y reportes reflejan información operativa.

---

## Stack frontend

- Next.js App Router
- React
- JavaScript
- Tailwind CSS v4
- Backend Django REST Framework
- Deploy frontend: Vercel
- Deploy backend: Render

---

## Arquitectura frontend

Estructura principal:

```txt
frontend/
  src/
    app/
    components/
      auth/
      dashboard/
      incidents/
      layout/
      reports/
      ui/
    constants/
    hooks/
    lib/
```

Criterios aplicados:

- Componentes pequeños y reutilizables.
- Server Components por defecto cuando aplica.
- Client Components solo para interacción, sesión y consumo autenticado desde navegador.
- JSDoc en componentes y lógica relevante.
- HTML semántico y atributos de accesibilidad básicos.
- Separación entre capa API, componentes de UI y lógica de permisos.

---

## Autenticación

La autenticación actual funciona con cookies HttpOnly gestionadas por backend.

El frontend:

- Usa `credentials: "include"`.
- No guarda `access` ni `refresh` token en `localStorage`.
- No envía `Authorization: Bearer`.
- Valida sesión con `GET /api/auth/me/`.
- Cachea solo datos no sensibles del usuario para pintar UI.

Endpoints usados:

```txt
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/token/refresh/
GET  /api/auth/me/
```

Estado actual:

- Login funcionando en localhost.
- Login funcionando desde Vercel Preview.
- CORS funcionando.
- Cookies HttpOnly funcionando.
- Rutas autenticadas protegidas.

---

## Rutas protegidas

Rutas privadas:

```txt
/dashboard
/incidents
/incidents/[id]
/incidents/new
/reports
```

Comportamiento esperado:

- Sin sesión: redirección a `/`.
- Con sesión válida: acceso permitido.
- La validación se hace contra `/api/auth/me/`.

---

## Roles del producto

Flujo esperado por rol:

```txt
operador   → crea/reporta incidentes
supervisor → asigna técnico
tecnico    → resuelve incidentes asignados
manager    → lectura general, reportes, asignación
admin      → acceso total
```

---

## Navegación por rol

La navegación lateral está filtrada según rol.

### operador

- Dashboard
- Incidentes
- Reportar incidente

### supervisor

- Dashboard
- Incidentes
- Reportes

### tecnico

- Dashboard
- Incidentes

### manager

- Dashboard
- Incidentes
- Reportes

### admin

- Dashboard
- Incidentes
- Reportar incidente
- Reportes

Nota: esta es una protección de UX. La autorización real sigue siendo responsabilidad del backend.

---

## Protección de páginas por rol

Además de ocultar links en el sidebar, algunas páginas están protegidas visualmente por rol:

```txt
/incidents/new → operador, admin
/reports       → supervisor, manager, admin
```

Si un usuario intenta entrar manualmente a una ruta no permitida, la UI muestra un estado de acceso no disponible.

---

## Endpoints integrados

### Auth

```txt
POST /api/auth/login/
POST /api/auth/logout/
GET  /api/auth/me/
```

### Reportes / Incidentes

```txt
GET    /api/reportes/
POST   /api/reportes/
GET    /api/reportes/<id>/
PATCH  /api/reportes/<id>/asignar/
PATCH  /api/reportes/<id>/resolver/
GET    /api/reportes/<id>/adjuntos/
GET    /api/reportes/dashboard/
```

### Catálogos

```txt
GET /api/areas/
GET /api/tipos-incidente/
GET /api/causas-raiz/
GET /api/usuarios/
```

---

## Flujo implementado

### 1. Login

El usuario inicia sesión con email y contraseña.

Resultado esperado:

- Backend valida credenciales.
- Backend setea cookies HttpOnly.
- Frontend valida sesión con `/auth/me/`.
- Usuario es redirigido a `/dashboard`.

---

### 2. Creación de incidente

Rol esperado:

```txt
operador
admin
```

Endpoint:

```txt
POST /api/reportes/
```

El formulario carga tipos reales desde:

```txt
GET /api/tipos-incidente/
```

La creación ya no usa datos mock ni persistencia local.

---

### 3. Listado de incidentes

Endpoint:

```txt
GET /api/reportes/
```

El listado muestra incidentes reales del backend, con datos adaptados para UI:

- Título
- Área
- Tipo
- Prioridad
- Estado
- Fecha
- Reportante
- Técnico asignado

---

### 4. Detalle de incidente

Endpoint:

```txt
GET /api/reportes/<id>/
```

El detalle muestra:

- Descripción
- Área
- Tipo
- Prioridad
- Estado
- Turno
- Ubicación
- Fechas
- Reportante
- Técnico asignado
- Historial
- Archivos
- Solución aplicada si existe

---

### 5. Asignación de técnico

Endpoint:

```txt
PATCH /api/reportes/<id>/asignar/
```

Body esperado:

```json
{
  "asignado_a": 5
}
```

Roles esperados:

```txt
supervisor
manager
admin
```

Estado actual:

- Manager puede asignar.
- Backend debe confirmar/corregir permiso para supervisor.

---

### 6. Resolución de incidente

Endpoint:

```txt
PATCH /api/reportes/<id>/resolver/
```

Body esperado:

```json
{
  "solucion": "Descripción de la solución aplicada."
}
```

Rol esperado:

```txt
tecnico asignado
```

Resultado esperado:

- Estado cambia a `Cerrado`.
- Se guarda solución.
- Se registra fecha de resolución.
- El cambio persiste en listado y detalle.

---

## Limpieza técnica realizada

Se eliminaron restos del flujo mock/local:

- Persistencia local de incidentes.
- Datos mock de incidentes.
- Lista mock de técnicos.
- Imports obsoletos relacionados con `incidentStorage`.

Se movió `INCIDENT_STATUS` a constantes compartidas.

---

## Estados de UI

Se incorporaron estados reutilizables para:

- Loading
- Error
- Empty state
- Not found
- Acceso no disponible

Pantallas revisadas:

```txt
/dashboard
/incidents
/incidents/[id]
/incidents/new
/reports
```

---

## QA

Existe checklist de QA en:

```txt
Docs/frontend-qa-checklist.md
```

Ese documento debe usarse para validar el flujo completo antes de la demo.

---

## Pendientes frontend

- Ejecutar QA completo con todos los roles.
- Corregir bugs que aparezcan durante QA.
- Revisar detalles responsive finales.
- Revisar textos finales visibles para usuario.
- Validar dashboard/reportes con datos reales suficientes.

---

## Pendientes backend

- Confirmar que `supervisor` pueda asignar técnico.
- Confirmar credenciales válidas de prueba para todos los roles.
- Confirmar si `manager` puede resolver incidentes o solo puede supervisar.
- Confirmar si `admin` debe tener todas las acciones habilitadas.
- Confirmar reglas de visibilidad de incidentes por área/rol.
- Confirmar uso final de `/api/reportes/dashboard/`.

---

## Criterio de estado actual

El frontend está en estado funcional de MVP.

El flujo ya puede demostrarse, con la salvedad de que la asignación por supervisor depende del ajuste final de permisos en backend.
