# Guía para correr el Frontend de OpsCore en local

Esta guía explica cómo levantar el frontend de **OpsCore** en una máquina local usando el backend real desplegado en Render.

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

Si alguno de esos comandos falla, primero hay que instalar la herramienta correspondiente.

---

## 2. Clonar el proyecto

Desde la carpeta donde quieras guardar el proyecto:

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
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

> Esta variable debe apuntar al backend real de Render. No debe incluir slash final.

---

## 7. Levantar el servidor de desarrollo

```bash
npm run dev
```

Luego abrir la URL indicada por Next.js, normalmente:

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

La autenticación funciona con cookies HttpOnly gestionadas por el backend.

El frontend:

- Usa `credentials: "include"` en requests autenticadas.
- Valida sesión con `GET /api/auth/me/`.
- No guarda access tokens en `localStorage`.
- No guarda refresh tokens en `localStorage`.
- No envía `Authorization: Bearer`.

Endpoints principales:

```txt
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/token/refresh/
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

### Incidentes / reportes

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
GET /api/usuarios/tecnicos/
```

> Para el selector de asignación se debe usar `GET /api/usuarios/tecnicos/`. No usar `GET /api/usuarios/` para cargar técnicos.

---

## 12. Estructura importante del frontend

```txt
frontend/src/app
```

Rutas de Next.js App Router.

```txt
frontend/src/components
```

Componentes reutilizables y secciones de UI.

```txt
frontend/src/components/auth
```

Login, guards, session badge y logout.

```txt
frontend/src/components/incidents
```

Formulario, listado, detalle, asignación y resolución de incidentes.

```txt
frontend/src/components/layout
```

Navbar, Sidebar y layout principal.

```txt
frontend/src/lib
```

Capa de integración con API real y manejo de sesión no sensible.

```txt
frontend/src/hooks
```

Hooks de sesión y lógica compartida de cliente.

---

## 13. Validar build

Antes de avisar que algo está listo:

```bash
npm run build
```

El build debe pasar sin errores antes de mergear o deployar.

---

## 14. Errores comunes

### Error: `Could not read package.json`

Estás parado en la carpeta incorrecta.

Solución:

```bash
cd frontend
npm install
npm run dev
```

---

### Error: `Module not found`

Puede deberse a:

- Archivo inexistente.
- Carpeta mal escrita.
- Diferencia entre mayúsculas y minúsculas.
- Import incorrecto.

En Windows puede funcionar aunque el casing esté mal, pero en Linux/Vercel puede fallar.

---

### Error CORS

Si el navegador bloquea requests al backend, revisar que el dominio del frontend esté agregado en el backend.

Para cookies HttpOnly cross-site, backend debe permitir credenciales y el origin exacto del frontend.

---

### Render demora en responder

Render puede tardar si el servicio está dormido. Para QA o demo, abrir la app unos minutos antes y ejecutar un login de prueba.

---

## 15. DevTools recomendado

Durante pruebas, abrir Chrome DevTools.

### Network

Confirmar:

```txt
POST /api/auth/login/                  200
GET  /api/auth/me/                     200
GET  /api/reportes/                    200
POST /api/reportes/                    200/201
GET  /api/usuarios/tecnicos/           200
PATCH /api/reportes/<id>/asignar/      200
PATCH /api/reportes/<id>/resolver/     200
```

### Application → Storage

Confirmar:

- No existe `access` token en `localStorage`.
- No existe `refresh` token en `localStorage`.
- Si existe `opscore-auth-session`, contiene solo datos no sensibles para UI.
- Las cookies de sesión existen bajo el dominio del backend.
- Las cookies son `HttpOnly`.
- Las cookies son `Secure` en producción.
- Las cookies usan `SameSite=None` en producción.

---

## 16. Comandos rápidos

Desde la raíz:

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

---

## 17. Mensaje corto para compartir con el equipo

```md
Para probar el frontend de OpsCore no hay que abrir un index.html con Live Server. El proyecto está hecho con Next.js.

Desde la raíz del repo:

```bash
git checkout develop
git pull origin develop
cd frontend
npm install
npm run dev
```

Revisar que exista:

```env
NEXT_PUBLIC_API_URL=https://s04-26-equipo-19-web-app-development.onrender.com/api
```

Luego abrir:

```txt
http://localhost:3000
```

Flujo principal:

Operador crea incidente → Supervisor asigna técnico → Técnico resuelve → Supervisor/Manager revisa trazabilidad.
```

---

## Nota final

La forma correcta de validar este proyecto es:

> Testear el frontend en el navegador levantando Next.js con `npm run dev`.

No se debe testear abriendo un HTML suelto.
