# Guía para correr el Frontend de OpsCore en local

Esta guía explica cómo levantar el frontend de **OpsCore** en una máquina local usando el backend real desplegado en Render a través del proxy interno de Next.js.

> **Importante:** OpsCore usa **Next.js App Router**. No se debe abrir un archivo `index.html` con Live Server. La aplicación se ejecuta con el servidor de desarrollo de Next.js y se prueba desde el navegador.

---

## 1. Requisitos previos

Antes de empezar, asegurarse de tener instalado:

- Node.js
- npm
- Git

Verificación:

```bash
node -v
npm -v
git --version
```

---

## 2. Clonar el proyecto

```bash
git clone https://github.com/No-Country-simulation/S04-26-Equipo-19-Web-App-Development.git
cd S04-26-Equipo-19-Web-App-Development
```

---

## 3. Usar la rama correcta

Para trabajo diario y QA de integración:

```bash
git checkout develop
git pull origin develop
```

Para validar exactamente la versión productiva:

```bash
git checkout main
git pull origin main
```

---

## 4. Entrar a la carpeta del frontend

```bash
cd frontend
```

Todos los comandos de Node deben ejecutarse dentro de `frontend/`.

---

## 5. Instalar dependencias

```bash
npm install
```

---

## 6. Configurar variables de entorno

Crear o revisar el archivo:

```txt
frontend/.env.local
```

Contenido esperado:

```env
NEXT_PUBLIC_API_URL=/api/backend
BACKEND_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

### Importante

`NEXT_PUBLIC_API_URL` debe apuntar al proxy interno de Next:

```env
NEXT_PUBLIC_API_URL=/api/backend
```

No debe apuntar directo a Render en producción ni en pruebas mobile:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

El proxy está implementado en:

```txt
frontend/src/app/api/backend/[...path]/route.js
```

---

## 7. Levantar el servidor de desarrollo

```bash
npm run dev
```

Luego abrir:

```txt
http://localhost:3000
```

---

## 8. Rutas principales

| Ruta | Descripción |
| --- | --- |
| `/` | Login / landing de acceso |
| `/dashboard` | Panel principal protegido |
| `/incidents` | Listado de incidentes reales |
| `/incidents/new` | Formulario de creación de incidente |
| `/incidents/[id]` | Detalle de incidente |
| `/reports` | Reportes y métricas operativas |

Las rutas privadas requieren sesión activa validada contra el backend.

---

## 9. Autenticación local

La autenticación funciona con cookies HttpOnly gestionadas por el backend y servidas al navegador mediante el proxy interno de Next.

El frontend:

- Usa `credentials: "include"` en requests autenticadas.
- Valida sesión con `GET /api/backend/auth/me`.
- No guarda access tokens en `localStorage`.
- No guarda refresh tokens en `localStorage`.
- No envía `Authorization: Bearer`.

Endpoints browser-facing:

```txt
POST /api/backend/auth/login
POST /api/backend/auth/logout
GET  /api/backend/auth/me
```

El proxy reenvía a:

```txt
POST /api/auth/login/
POST /api/auth/logout/
GET  /api/auth/me/
```

---

## 10. Flujo principal para probar en local

### Operador

1. Iniciar sesión como operador.
2. Entrar a `/incidents/new`.
3. Crear un incidente.
4. Confirmar que aparece en `/incidents`.
5. Abrir el detalle.

### Supervisor o manager

1. Iniciar sesión como supervisor o manager.
2. Abrir un incidente abierto.
3. Cargar técnicos disponibles.
4. Asignar técnico.
5. Confirmar que el incidente pasa a `En proceso`.

### Técnico

1. Iniciar sesión como técnico asignado.
2. Abrir el incidente asignado.
3. Completar solución aplicada.
4. Resolver/cerrar el incidente.
5. Confirmar persistencia después de recargar.

---

## 11. Endpoints reales integrados

Browser-facing endpoints esperados:

```txt
GET    /api/backend/reportes
POST   /api/backend/reportes
GET    /api/backend/reportes/<id>
PATCH  /api/backend/reportes/<id>/asignar
PATCH  /api/backend/reportes/<id>/resolver
GET    /api/backend/reportes/dashboard
GET    /api/backend/areas
GET    /api/backend/tipos-incidente
GET    /api/backend/causas-raiz
GET    /api/backend/usuarios/tecnicos
```

> Para el selector de asignación se debe usar `/api/backend/usuarios/tecnicos`. No usar `/api/backend/usuarios` para cargar técnicos.

---

## 12. Estructura importante del frontend

```txt
frontend/src/app
```

Rutas de Next.js App Router, incluyendo el proxy en `api/backend/[...path]/route.js`.

```txt
frontend/src/components
```

Componentes reutilizables y secciones de UI.

```txt
frontend/src/components/layout
```

Navbar, Sidebar y navegación responsive mobile/tablet.

```txt
frontend/src/lib
```

Capa de integración con API real y manejo de sesión no sensible.

---

## 13. Validar build

Antes de avisar que algo está listo:

```bash
npm run build
```

---

## 14. DevTools recomendado

Durante pruebas, abrir Chrome DevTools.

### Network

Confirmar que el navegador llama al proxy:

```txt
POST /api/backend/auth/login          200
GET  /api/backend/auth/me             200
GET  /api/backend/reportes            200
POST /api/backend/reportes            200/201
GET  /api/backend/usuarios/tecnicos   200
PATCH /api/backend/reportes/<id>/asignar   200
PATCH /api/backend/reportes/<id>/resolver  200
```

El navegador no debe llamar directo a:

```txt
https://s04-26-equipo-19-web-app-development.onrender.com/api
```

---

## 15. Responsive

Validar:

- Mobile: sidebar oculto.
- Tablet: sidebar oculto.
- Desktop: sidebar visible.
- Mobile/tablet: menú hamburguesa visible.
- Drawer mobile muestra usuario, rol, navegación y logout.
- No hay overflow horizontal.

---

## 16. Comandos rápidos

```bash
git checkout develop
git pull origin develop
cd frontend
npm install
npm run dev
```

Validar build:

```bash
npm run build
```
