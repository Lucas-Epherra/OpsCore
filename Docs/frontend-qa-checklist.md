# OpsCore — Frontend QA Checklist

## Objetivo

Este documento define el checklist de validación funcional del frontend para el MVP de OpsCore.

El objetivo es verificar que el flujo principal de gestión de incidentes funcione correctamente desde el navegador usando backend real, autenticación real con cookies HttpOnly, proxy interno de Next.js y permisos por rol.

---

## Alcance del QA

Este checklist cubre:

- Autenticación real con Django REST Framework.
- Proxy interno de Next.js en `/api/backend/*`.
- Cookies HttpOnly.
- Protección de rutas privadas.
- Navegación condicionada por rol.
- Navegación mobile/tablet con menú hamburguesa.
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

- Vercel Production.
- Vercel Preview.
- Localhost frontend contra backend Render usando el proxy de Next.
- Chrome DevTools abierto en pestaña Network.
- Dispositivo mobile real.

Variables esperadas del frontend:

```env
NEXT_PUBLIC_API_URL=/api/backend
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

---

## Estado esperado de integración

Antes de iniciar QA, confirmar:

- [ ] El frontend carga correctamente.
- [ ] El backend de Render responde.
- [ ] El proxy `/api/backend/*` responde desde Vercel.
- [ ] `POST /api/backend/auth/login` responde correctamente con credenciales válidas.
- [ ] `GET /api/backend/auth/me` responde `200` después del login.
- [ ] Las requests autenticadas usan cookies HttpOnly.
- [ ] No se guarda `access` ni `refresh` token en `localStorage`.
- [ ] No se usa `Authorization: Bearer` desde frontend.
- [ ] Las rutas privadas redirigen a `/` cuando no hay sesión.
- [ ] No hay errores CORS en consola.
- [ ] No hay errores 500 en backend durante el flujo principal.
- [ ] El navegador no llama directo a Render.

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

### Caso 1.1 — Login válido desktop

Pasos:

1. Abrir la aplicación en desktop.
2. Ingresar email y contraseña válidos.
3. Opcional: usar el botón Mostrar/Ocultar contraseña.
4. Enviar formulario.
5. Confirmar redirección a `/dashboard`.

Resultado esperado:

- [ ] `POST /api/backend/auth/login` responde `200`.
- [ ] `GET /api/backend/auth/me` responde `200`.
- [ ] El usuario es redirigido a `/dashboard`.
- [ ] Se muestra badge de sesión.
- [ ] Se muestra rol correcto.
- [ ] No se guarda `access` ni `refresh` token en `localStorage`.
- [ ] La sesión se mantiene al recargar.

### Caso 1.2 — Login válido mobile

Pasos:

1. Abrir la URL production desde un dispositivo mobile real.
2. Ingresar email y contraseña válidos.
3. Usar Mostrar/Ocultar contraseña.
4. Enviar formulario.
5. Confirmar redirección a `/dashboard`.

Resultado esperado:

- [ ] Login funciona en mobile.
- [ ] No aparece error de validación de sesión.
- [ ] Las requests pasan por `/api/backend/*`.
- [ ] La sesión queda activa después de recargar.

### Caso 1.3 — Login inválido

- [ ] El backend responde error controlado.
- [ ] El frontend muestra mensaje claro.
- [ ] El usuario permanece en login.
- [ ] No se accede a rutas privadas.

### Caso 1.4 — Campos vacíos

- [ ] Email vacío muestra validación local.
- [ ] Contraseña vacía muestra validación local.
- [ ] Email inválido muestra validación local.
- [ ] No se dispara request innecesaria si fallan validaciones locales.

### Caso 1.5 — Logout

- [ ] Se ejecuta `POST /api/backend/auth/logout`.
- [ ] Se limpia la sesión visual.
- [ ] El usuario vuelve a `/`.
- [ ] `/dashboard` redirige a `/` sin sesión.

---

## Flujo 2 — Login UX

Validar:

- [ ] Password field está oculto por defecto.
- [ ] Usuario puede mostrar contraseña.
- [ ] Usuario puede ocultar contraseña nuevamente.
- [ ] Toggle no limpia el valor del input.
- [ ] Toggle tiene `aria-label` o equivalente accesible.
- [ ] Toggle es usable con teclado.
- [ ] Login funciona después de usar el toggle.

---

## Flujo 3 — Protección de rutas

Validar sin sesión activa:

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

---

## Flujo 4 — Navegación por rol

### operador

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportar incidente`.
- [ ] No ve `Reportes`.

### supervisor

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportes`.
- [ ] Puede asignar técnico.

### tecnico

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] No ve `Reportar incidente`.
- [ ] No ve `Reportes`.

### manager

- [ ] Ve `Dashboard`.
- [ ] Ve `Incidentes`.
- [ ] Ve `Reportes`.
- [ ] Puede asignar técnico.

---

## Flujo 5 — Mobile / Tablet Navigation

Validar en mobile y tablet:

- [ ] Sidebar está oculto debajo de `lg`.
- [ ] Navbar muestra menú hamburguesa.
- [ ] Hamburguesa abre drawer lateral.
- [ ] Drawer muestra información de usuario autenticado.
- [ ] Drawer muestra rol activo.
- [ ] Drawer muestra links según rol.
- [ ] Drawer permite logout.
- [ ] Drawer se cierra al navegar.
- [ ] Drawer se cierra con botón cerrar.
- [ ] No hay overflow horizontal.
- [ ] El contenido principal sigue usable.

---

## Flujo 6 — Operador crea incidente

Usuario requerido: `operador`.

Resultado esperado:

- [ ] `GET /api/backend/tipos-incidente` responde `200`.
- [ ] `POST /api/backend/reportes` responde `201` o `200`.
- [ ] El incidente se crea en backend.
- [ ] El incidente aparece en `/incidents`.
- [ ] El incidente aparece con estado `Abierto`.
- [ ] El incidente persiste después de recargar.

---

## Flujo 7 — Listado y detalle de incidentes

Resultado esperado:

- [ ] `GET /api/backend/reportes` responde `200`.
- [ ] El listado muestra incidentes reales.
- [ ] El detalle carga desde `GET /api/backend/reportes/<id>`.
- [ ] El detalle muestra título, descripción, área, tipo, prioridad, estado, turno y ubicación.
- [ ] El detalle muestra técnico asignado si existe.
- [ ] Historial y archivos no rompen si vienen vacíos.

---

## Flujo 8 — Asignación de técnico

Usuarios esperados:

- `supervisor`
- `manager`
- `admin`

Endpoint de carga de técnicos:

```txt
GET /api/backend/usuarios/tecnicos
```

Endpoint de asignación:

```txt
PATCH /api/backend/reportes/<id>/asignar
```

Resultado esperado:

- [ ] Se listan técnicos activos.
- [ ] Supervisor puede asignar técnico.
- [ ] Manager puede asignar técnico.
- [ ] `PATCH` responde `200`.
- [ ] Estado cambia a `En proceso`.
- [ ] Técnico asignado persiste después de recargar.

Casos negativos:

- [ ] `operador` no puede asignar técnico.
- [ ] `tecnico` no puede asignar técnico.
- [ ] Frontend muestra mensaje claro si backend devuelve `403`.

---

## Flujo 9 — Técnico resuelve incidente

Usuario requerido: `tecnico` asignado.

Endpoint:

```txt
PATCH /api/backend/reportes/<id>/resolver
```

Resultado esperado:

- [ ] Técnico asignado puede resolver.
- [ ] Estado cambia a `Cerrado` o equivalente final.
- [ ] Solución queda guardada.
- [ ] Incidente cerrado persiste al recargar.

---

## Flujo 10 — Dashboard y Reportes

- [ ] Dashboard carga sin error.
- [ ] Reportes carga para roles autorizados.
- [ ] No rompe si no hay datos.
- [ ] Muestra estado de carga/error/vacío cuando corresponde.

---

## Flujo 11 — Responsive

Validar al menos:

- Mobile: 360px.
- Mobile grande: 430px.
- Tablet: 768px.
- Desktop: 1280px.
- Desktop amplio: 1440px.

Resultado esperado:

- [ ] No hay overflow horizontal.
- [ ] Sidebar no rompe layout.
- [ ] Menú hamburguesa reemplaza sidebar en mobile/tablet.
- [ ] Formularios son usables en mobile.
- [ ] Cards mantienen jerarquía visual.
- [ ] Botones principales son fáciles de tocar.

---

## Flujo 12 — DevTools Network

Durante el flujo completo, revisar:

```txt
POST  /api/backend/auth/login
GET   /api/backend/auth/me
POST  /api/backend/auth/logout
GET   /api/backend/reportes
POST  /api/backend/reportes
GET   /api/backend/reportes/<id>
GET   /api/backend/usuarios/tecnicos
PATCH /api/backend/reportes/<id>/asignar
PATCH /api/backend/reportes/<id>/resolver
GET   /api/backend/tipos-incidente
```

Confirmar:

- [ ] No hay errores CORS.
- [ ] No hay errores 500.
- [ ] Los 401/403 aparecen solo cuando corresponden.
- [ ] Las requests autenticadas incluyen cookies.
- [ ] No se envían tokens en `Authorization`.
- [ ] El browser no llama directo a Render.

---

## Producción / Smoke Test

Después de deployar producción, validar:

- [ ] Login funciona desktop.
- [ ] Login funciona mobile.
- [ ] Cookies se setean correctamente.
- [ ] Operador puede crear incidente.
- [ ] Supervisor puede cargar técnicos.
- [ ] Supervisor puede asignar técnico.
- [ ] Técnico puede resolver.
- [ ] Datos persisten al recargar.
- [ ] Mobile/tablet tienen navegación disponible.
- [ ] No aparecen textos visibles de desarrollo o sprint.
- [ ] No hay errores críticos en Network.

---

## Criterio de aprobación

Este checklist se considera aprobado cuando:

- [ ] El flujo operador → supervisor/manager → técnico funciona completo.
- [ ] Las rutas privadas están protegidas.
- [ ] La navegación respeta roles.
- [ ] Mobile/tablet tienen hamburguesa funcional.
- [ ] Login funciona en desktop y mobile production.
- [ ] No hay bloqueos CORS.
- [ ] No hay dependencia de tokens en `localStorage`.
- [ ] El MVP puede explicarse y demostrarse de punta a punta.
