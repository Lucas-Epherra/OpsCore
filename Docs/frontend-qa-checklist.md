# OpsCore — Frontend QA Checklist

## Objetivo

Este documento define el checklist de validación funcional del frontend para el MVP de OpsCore.

El objetivo es verificar que el flujo principal de gestión de incidentes funcione correctamente desde el navegador usando backend real, autenticación real con cookies HttpOnly y permisos por rol.

---

## Alcance del QA

Este checklist cubre:

- Autenticación real con Django REST Framework.
- Cookies HttpOnly.
- Protección de rutas privadas.
- Navegación condicionada por rol.
- Creación de incidentes.
- Listado y detalle de incidentes.
- Asignación de técnico por supervisor, manager o admin.
- Resolución/cierre de incidentes por técnico asignado.
- Dashboard y reportes.
- Estados de carga, error y vacío.
- Validaciones básicas de accesibilidad.
- Revisión de requests en DevTools.
- Validación de producción o preview de Vercel.

---

## Entorno de prueba

Validar preferentemente en:

- Vercel Production o Vercel Preview.
- Localhost frontend contra backend Render.
- Chrome DevTools abierto en pestaña Network.

Variable esperada del frontend:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

---

## Estado esperado de integración

Antes de iniciar QA, confirmar:

- [ ] El frontend carga correctamente.
- [ ] El backend de Render responde.
- [ ] El dominio frontend está permitido por CORS en backend.
- [ ] `POST /api/auth/login/` responde correctamente con credenciales válidas.
- [ ] `GET /api/auth/me/` responde `200` después del login.
- [ ] Las requests autenticadas usan cookies HttpOnly.
- [ ] No se guarda `access` ni `refresh` token en `localStorage`.
- [ ] No se usa `Authorization: Bearer` desde frontend.
- [ ] Las rutas privadas redirigen a `/` cuando no hay sesión.
- [ ] No hay errores CORS en consola.
- [ ] No hay errores 500 en backend durante el flujo principal.

---

## Usuarios de prueba

Completar con credenciales válidas confirmadas por backend.

> No commitear passwords reales si el repositorio es público. Usar este cuadro solo como referencia interna o reemplazar passwords por `***`.

| Rol | Email | Password | Estado |
| --- | --- | --- | --- |
| operador | Pendiente | `***` | Pendiente |
| supervisor | Pendiente | `***` | Pendiente |
| tecnico | Pendiente | `***` | Pendiente |
| manager | Pendiente | `***` | Pendiente |
| admin | Pendiente | `***` | Pendiente |

---

## Flujo 1 — Login y sesión

### Caso 1.1 — Login válido

Pasos:

1. Abrir la aplicación.
2. Ingresar email y contraseña válidos.
3. Enviar formulario.
4. Confirmar redirección a `/dashboard`.

Resultado esperado:

- [ ] `POST /api/auth/login/` responde `200`.
- [ ] El usuario es redirigido a `/dashboard`.
- [ ] Se muestra badge de sesión.
- [ ] Se muestra rol correcto.
- [ ] `GET /api/auth/me/` responde `200`.
- [ ] No se guarda `access` ni `refresh` token en `localStorage`.
- [ ] La sesión se mantiene al recargar la página.

---

### Caso 1.2 — Login inválido

Pasos:

1. Ingresar email válido con contraseña incorrecta.
2. Enviar formulario.

Resultado esperado:

- [ ] El backend responde error controlado.
- [ ] El frontend muestra mensaje claro.
- [ ] El usuario permanece en la pantalla de login.
- [ ] No se accede a rutas privadas.
- [ ] No se setean cookies de sesión válidas.

---

### Caso 1.3 — Campos vacíos

Pasos:

1. Enviar formulario sin email.
2. Enviar formulario sin contraseña.
3. Enviar formulario con email inválido.

Resultado esperado:

- [ ] El email vacío muestra validación local.
- [ ] La contraseña vacía muestra validación local.
- [ ] El email inválido muestra validación local.
- [ ] No se dispara request innecesaria al backend si fallan validaciones locales.

---

### Caso 1.4 — Logout

Pasos:

1. Iniciar sesión.
2. Presionar `Cerrar sesión`.
3. Intentar entrar manualmente a `/dashboard`.

Resultado esperado:

- [ ] Se ejecuta `POST /api/auth/logout/`.
- [ ] Se limpia la sesión visual.
- [ ] El usuario vuelve a `/`.
- [ ] `/dashboard` redirige a `/`.
- [ ] `GET /api/auth/me/` deja de devolver usuario autenticado.

---

## Flujo 2 — Protección de rutas

Validar sin sesión activa.

Rutas a probar manualmente:

- `/dashboard`
- `/incidents`
- `/incidents/new`
- `/incidents/1`
- `/reports`

Resultado esperado:

- [ ] Todas redirigen a `/`.
- [ ] No se muestra contenido privado antes de validar sesión.
- [ ] No aparece error visual roto.
- [ ] No queda la app en estado de carga infinito.

Validar con sesión activa:

- [ ] `/dashboard` permite acceso.
- [ ] `/incidents` permite acceso.
- [ ] `/incidents/new` permite acceso si el rol puede crear incidentes.
- [ ] `/incidents/[id]` permite acceso.
- [ ] `/reports` permite acceso si el rol puede ver reportes.

---

## Flujo 3 — Navegación por rol

### operador

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportar incidente`.
- [ ] No ve `Reportes`.

### supervisor

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportes`.
- [ ] No ve `Reportar incidente`.

### tecnico

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] No ve `Reportar incidente`.
- [ ] No ve `Reportes`.

### manager

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportes`.
- [ ] No ve `Reportar incidente`.

### admin

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportar incidente`.
- [ ] Ve `Reportes`.

---

## Flujo 4 — Operador crea incidente

Usuario requerido:

- `operador`

Pasos:

1. Iniciar sesión como operador.
2. Entrar a `/incidents/new`.
3. Completar título.
4. Completar descripción.
5. Seleccionar área.
6. Seleccionar tipo de incidente real desde backend.
7. Seleccionar prioridad.
8. Seleccionar turno.
9. Completar ubicación/sector.
10. Enviar formulario.

Resultado esperado:

- [ ] `GET /api/tipos-incidente/` responde `200`.
- [ ] `POST /api/reportes/` responde `201` o `200`.
- [ ] El incidente se crea en backend.
- [ ] La confirmación muestra el tipo elegido.
- [ ] El incidente aparece en `/incidents`.
- [ ] El incidente aparece con estado `Abierto`.
- [ ] El incidente tiene fecha de reporte.
- [ ] El incidente tiene reportante correcto.
- [ ] El incidente persiste después de recargar.

---

## Flujo 5 — Listado y detalle de incidentes

Pasos:

1. Iniciar sesión.
2. Entrar a `/incidents`.
3. Abrir un incidente existente.

Resultado esperado:

- [ ] `GET /api/reportes/` responde `200`.
- [ ] El listado muestra incidentes reales.
- [ ] Las prioridades se muestran correctamente.
- [ ] Los estados se muestran correctamente.
- [ ] El detalle carga desde `GET /api/reportes/<id>/`.
- [ ] El detalle muestra título.
- [ ] El detalle muestra descripción.
- [ ] El detalle muestra área.
- [ ] El detalle muestra tipo.
- [ ] El detalle muestra prioridad.
- [ ] El detalle muestra estado.
- [ ] El detalle muestra turno.
- [ ] El detalle muestra ubicación.
- [ ] El detalle muestra reportante.
- [ ] El detalle muestra técnico asignado si existe.
- [ ] El historial no rompe si viene vacío.
- [ ] Los archivos no rompen si vienen vacíos.
- [ ] Si el incidente no existe, la UI muestra un estado claro.

---

## Flujo 6 — Asignación de técnico

Usuarios esperados:

- `supervisor`
- `manager`
- `admin`

Endpoint de carga de técnicos:

```txt
GET /api/usuarios/tecnicos/
```

Endpoint de asignación:

```txt
PATCH /api/reportes/<id>/asignar/
```

Body esperado:

```json
{
  "asignado_a": 5
}
```

Pasos:

1. Iniciar sesión con rol autorizado.
2. Abrir un incidente abierto.
3. Confirmar que el selector carga técnicos activos.
4. Seleccionar técnico.
5. Enviar asignación.
6. Recargar el detalle.

Resultado esperado:

- [ ] `GET /api/usuarios/tecnicos/` responde `200`.
- [ ] Se listan técnicos activos.
- [ ] `PATCH /api/reportes/<id>/asignar/` responde `200`.
- [ ] El estado cambia a `En proceso`.
- [ ] Se muestra técnico asignado.
- [ ] Se registra fecha de asignación si backend la devuelve.
- [ ] Se actualiza el historial si backend lo devuelve.
- [ ] La asignación persiste después de recargar.
- [ ] Supervisor puede asignar técnico.
- [ ] Manager puede asignar técnico.
- [ ] Admin puede asignar técnico, si backend define ese permiso.

Casos negativos:

- [ ] `operador` no puede asignar técnico.
- [ ] `tecnico` no puede asignar técnico.
- [ ] Backend devuelve `403` si el rol no tiene permiso.
- [ ] Frontend muestra mensaje claro si backend devuelve `403`.

---

## Flujo 7 — Técnico resuelve incidente

Usuario requerido:

- `tecnico` asignado al incidente.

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

Pasos:

1. Iniciar sesión como técnico asignado.
2. Abrir incidente asignado.
3. Completar solución aplicada.
4. Enviar cierre.
5. Recargar el detalle.

Resultado esperado:

- [ ] `PATCH /api/reportes/<id>/resolver/` responde `200`.
- [ ] El estado cambia a `Cerrado`.
- [ ] Se guarda la solución.
- [ ] Se registra fecha de resolución.
- [ ] El incidente cerrado persiste al recargar.
- [ ] El listado muestra el incidente como cerrado.
- [ ] El detalle deja visible la solución aplicada.

Casos negativos:

- [ ] Técnico no asignado no puede resolver si backend aplica esa regla.
- [ ] Operador no puede resolver.
- [ ] Supervisor no puede resolver si el flujo final lo restringe.
- [ ] Manager no puede resolver si backend lo restringe.
- [ ] Si la solución está vacía, frontend valida antes de enviar.
- [ ] Si backend devuelve `403`, se muestra mensaje claro.

---

## Flujo 8 — Dashboard

Pasos:

1. Iniciar sesión.
2. Entrar a `/dashboard`.

Resultado esperado:

- [ ] El dashboard carga sin error.
- [ ] Muestra métricas reales o derivadas de reportes reales.
- [ ] No rompe si no hay incidentes.
- [ ] No rompe si Render demora en responder.
- [ ] Tiene estado de carga.
- [ ] Tiene estado de error.
- [ ] Tiene estado vacío si corresponde.
- [ ] Las métricas se actualizan al crear/asignar/cerrar incidentes o al recargar.

Endpoint esperado:

```txt
GET /api/reportes/
```

Endpoint opcional si backend lo usa:

```txt
GET /api/reportes/dashboard/
```

---

## Flujo 9 — Reportes

Usuario esperado:

- `supervisor`
- `manager`
- `admin`

Pasos:

1. Iniciar sesión con rol autorizado.
2. Entrar a `/reports`.

Resultado esperado:

- [ ] La pantalla carga correctamente.
- [ ] Muestra métricas por estado, área o tipo si hay datos.
- [ ] Muestra estado vacío si no hay datos.
- [ ] No está visible en sidebar para roles sin permiso.
- [ ] Si un rol sin permiso entra manualmente, la UI muestra estado de acceso no disponible o el backend bloquea datos.
- [ ] No aparecen errores visuales si la API responde con lista vacía.

---

## Flujo 10 — Estados de UI

Validar en las pantallas principales:

- `/dashboard`
- `/incidents`
- `/incidents/new`
- `/incidents/[id]`
- `/reports`

Cada pantalla debería contemplar:

- [ ] Estado de carga.
- [ ] Estado de error.
- [ ] Estado vacío.
- [ ] Estado con datos.
- [ ] Mensajes claros.
- [ ] Layout estable en mobile.
- [ ] Layout estable en tablet.
- [ ] Layout estable en desktop.
- [ ] No hay saltos bruscos de layout.
- [ ] No hay botones sin feedback durante envío.
- [ ] No hay formularios duplicando submits.

---

## Flujo 11 — Accesibilidad básica

Validar:

- [ ] Labels asociados a inputs.
- [ ] Botones con texto claro.
- [ ] Mensajes de error con `role="alert"` cuando corresponda.
- [ ] Navegación principal con `nav`.
- [ ] Contenido principal con `main`.
- [ ] Estados de carga con `aria-live` o `aria-busy` cuando corresponda.
- [ ] Contraste suficiente en botones.
- [ ] Contraste suficiente en badges.
- [ ] Contraste suficiente en estados de prioridad.
- [ ] Navegación usable con teclado.
- [ ] Foco visible en inputs y botones.
- [ ] Links con texto descriptivo.
- [ ] No se usa color como único indicador de estado.

---

## Flujo 12 — DevTools Network

Durante el flujo completo, revisar:

- [ ] `POST /api/auth/login/` responde `200`.
- [ ] `GET /api/auth/me/` responde `200` después de login.
- [ ] `POST /api/auth/logout/` responde correctamente.
- [ ] `GET /api/reportes/` responde `200`.
- [ ] `POST /api/reportes/` responde correctamente al crear.
- [ ] `GET /api/reportes/<id>/` responde `200`.
- [ ] `GET /api/usuarios/tecnicos/` responde `200` para roles autorizados.
- [ ] `PATCH /api/reportes/<id>/asignar/` responde según permisos.
- [ ] `PATCH /api/reportes/<id>/resolver/` responde según permisos.
- [ ] `GET /api/tipos-incidente/` responde `200`.
- [ ] No hay errores CORS.
- [ ] No hay errores 500.
- [ ] Los 403/401 aparecen solo cuando corresponden por permisos o sesión.
- [ ] Las requests autenticadas incluyen cookies.
- [ ] No se envían tokens desde frontend en `Authorization`.

---

## Flujo 13 — Cookies y storage

Validar en DevTools:

### Application → Cookies

- [ ] Existen cookies de sesión del dominio backend después del login.
- [ ] Las cookies son `HttpOnly`.
- [ ] Las cookies son `Secure` en producción.
- [ ] Las cookies usan `SameSite=None` en producción.
- [ ] Las cookies se limpian o invalidan al hacer logout.

### Application → Local Storage

- [ ] No existe `access`.
- [ ] No existe `refresh`.
- [ ] Si existe `opscore-auth-session`, contiene solo datos no sensibles de usuario.
- [ ] No se guardan JWTs en localStorage.

---

## Flujo 14 — Responsive

Validar al menos:

- Mobile: 360px.
- Mobile grande: 430px.
- Tablet: 768px.
- Desktop: 1280px.
- Desktop amplio: 1440px.

Pantallas a revisar:

- [ ] Home/Login.
- [ ] Dashboard.
- [ ] Incidents list.
- [ ] Incident detail.
- [ ] New incident form.
- [ ] Reports.

Resultado esperado:

- [ ] No hay overflow horizontal.
- [ ] Sidebar no rompe layout.
- [ ] Formularios son usables en mobile.
- [ ] Cards mantienen jerarquía visual.
- [ ] Botones principales son fáciles de tocar en mobile.
- [ ] Tablas/listas siguen siendo legibles.

---

## Flujo 15 — Flujo completo para demo

El flujo completo esperado para demo es:

1. Operador inicia sesión.
2. Operador crea incidente.
3. Incidente aparece en listado.
4. Supervisor asigna técnico.
5. Técnico asignado inicia sesión.
6. Técnico resuelve incidente.
7. Incidente queda cerrado.
8. Supervisor o manager revisa dashboard/reportes.
9. Logout corta acceso a rutas privadas.

Checklist:

- [ ] Operador puede crear incidente.
- [ ] Incidente queda abierto.
- [ ] Supervisor puede asignar técnico.
- [ ] Manager puede asignar técnico.
- [ ] Técnico asignado puede resolver.
- [ ] Incidente queda cerrado.
- [ ] Listado refleja estado final.
- [ ] Detalle refleja estado final.
- [ ] Dashboard refleja estado final.
- [ ] Reportes reflejan estado final si corresponde.

---

## Producción / Smoke Test

Después de deployar producción, validar:

- [ ] Login funciona desde el dominio production de Vercel.
- [ ] No hay bloqueo CORS.
- [ ] Cookies se setean correctamente.
- [ ] Operador puede crear incidente.
- [ ] Supervisor puede cargar técnicos.
- [ ] Supervisor puede asignar técnico.
- [ ] Técnico puede resolver.
- [ ] Datos persisten al recargar.
- [ ] No aparecen textos visibles de desarrollo, sprint o placeholders técnicos obsoletos.
- [ ] No hay errores críticos en Network.

---

## Pendientes conocidos

- [ ] Confirmar credenciales válidas de todos los roles en la DB de Render.
- [ ] Confirmar si `manager` puede resolver incidentes o solo puede supervisar.
- [ ] Confirmar si `admin` debe ver todas las acciones o solo administrar.
- [ ] Confirmar si `/api/reportes/dashboard/` reemplazará métricas derivadas desde `/api/reportes/`.
- [ ] Confirmar si técnicos solo pueden resolver incidentes asignados a ellos.
- [ ] Confirmar si operadores solo pueden ver incidentes propios o todos.
- [ ] Confirmar si supervisores ven incidentes de todas las áreas o solo de su área.

> La asignación de técnico por supervisor ya fue validada y no queda listada como pendiente.

---

## Bugs detectados durante QA

Registrar bugs con este formato:

```md
### BUG-001 — Título corto del bug

**Fecha:** YYYY-MM-DD  
**Entorno:** Localhost / Vercel Preview / Vercel Production  
**Usuario/Rol:** operador / supervisor / tecnico / manager / admin  
**Ruta:** `/ruta`  
**Endpoint relacionado:** `METHOD /api/...`

**Pasos para reproducir:**

1. Paso uno.
2. Paso dos.
3. Paso tres.

**Resultado actual:**

Descripción del comportamiento actual.

**Resultado esperado:**

Descripción del comportamiento esperado.

**Evidencia:**

- Captura:
- Request/Response:
- Consola:

**Severidad:** Baja / Media / Alta / Crítica  
**Estado:** Pendiente / En progreso / Resuelto / No aplica
```

---

## Criterio de aprobación

Este checklist se considera aprobado cuando:

- [ ] El flujo operador → supervisor/manager → técnico funciona completo.
- [ ] Las rutas privadas están protegidas.
- [ ] La navegación respeta roles.
- [ ] Los errores son claros.
- [ ] No hay bloqueos CORS.
- [ ] No hay dependencia de tokens en `localStorage`.
- [ ] El flujo puede demostrarse en Vercel Production o Preview.
- [ ] No hay errores 500 en el flujo principal.
- [ ] Los errores 401/403 aparecen solo cuando corresponden.
- [ ] El MVP puede explicarse y demostrarse de punta a punta.
