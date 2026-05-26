# OpsCore — Demo Script

## Objetivo de la demo

Mostrar cómo OpsCore permite registrar, asignar, seguir y cerrar incidentes operativos usando una plataforma centralizada.

La demo debe enfocarse en el valor del producto:

- Trazabilidad.
- Control de estados.
- Responsables claros.
- Seguimiento operativo.
- Reducción de registros informales en papel, WhatsApp o planillas.
- Base inicial para métricas y mejora continua.

---

## Contexto del problema

En muchos entornos operativos, las fallas, accidentes o desvíos se registran de forma informal.

Problemas comunes:

- Información dispersa.
- Falta de trazabilidad.
- Dificultad para saber quién está a cargo.
- Incidentes que quedan sin seguimiento.
- Poca visibilidad para supervisores y responsables.
- Dificultad para detectar patrones o áreas críticas.

OpsCore propone centralizar ese flujo en una web app simple, clara y orientada al seguimiento operativo.

---

## Pitch inicial

OpsCore es una web app de gestión de incidentes operativos.

Permite que un operador reporte una falla, que un supervisor o manager asigne un técnico responsable, y que el técnico registre la solución aplicada.

De esta forma, cada incidente queda trazado desde su creación hasta su cierre, permitiendo mejorar el control operativo y generar información útil para la toma de decisiones.

---

## Roles usados en la demo

### Operador

Responsable de reportar incidentes.

Acciones:

- Inicia sesión.
- Crea un incidente.
- Consulta incidentes.

---

### Supervisor

Responsable de seguimiento operativo.

Acciones esperadas:

- Inicia sesión.
- Visualiza incidentes.
- Asigna técnico.
- Consulta reportes.

---

### Manager

Responsable de control general.

Acciones:

- Inicia sesión.
- Visualiza incidentes.
- Asigna técnico.
- Consulta dashboard/reportes.

---

### Técnico

Responsable de resolver incidentes asignados.

Acciones:

- Inicia sesión.
- Visualiza incidente asignado.
- Registra solución.
- Cierra incidente.

---

## Flujo recomendado de demo

### 1. Presentar home/login

Mostrar pantalla inicial.

Puntos a mencionar:

- Acceso restringido a usuarios del sistema.
- Autenticación real conectada al backend.
- Sesión gestionada con cookies HttpOnly.

No dedicar demasiado tiempo técnico salvo que pregunten.

---

### 2. Login como operador

Acción:

1. Iniciar sesión como operador.
2. Mostrar redirección a `/dashboard`.

Puntos a mencionar:

- El usuario queda autenticado.
- Se muestra su rol.
- La navegación se adapta a sus permisos.

Resultado esperado:

- Dashboard visible.
- Sidebar con opciones de operador.
- Opción `Reportar incidente` disponible.

---

### 3. Crear incidente

Acción:

1. Ir a `/incidents/new`.
2. Completar formulario.
3. Seleccionar tipo real desde backend.
4. Enviar.

Datos sugeridos:

```txt
Título: Falla en cinta transportadora
Descripción: La cinta se detuvo durante la línea de producción y requiere revisión técnica.
Área: Producción
Tipo: Falla mecánica
Prioridad: Alta
Turno: Mañana
Ubicación: Línea 2, sector envasado
```

Puntos a mencionar:

- El incidente se guarda en backend.
- No se usa persistencia local.
- El formulario está pensado para reportes rápidos.
- La información queda disponible para seguimiento.

Resultado esperado:

- Incidente creado correctamente.
- Confirmación visual.
- Incidente aparece en listado.

---

### 4. Ver listado de incidentes

Acción:

1. Entrar a `/incidents`.
2. Mostrar el incidente creado.

Puntos a mencionar:

- El listado permite ver estado, prioridad y datos principales.
- Los estados permiten seguimiento rápido.
- El equipo puede identificar incidentes abiertos, en proceso o cerrados.

Resultado esperado:

- Incidente visible.
- Estado inicial `Abierto`.
- Prioridad visible.
- Área y tipo visibles.

---

### 5. Ver detalle del incidente

Acción:

1. Abrir el incidente creado.

Puntos a mencionar:

- El detalle centraliza toda la información.
- Se puede ver descripción completa, área, tipo, turno y ubicación.
- También se visualizan historial y archivos si backend los devuelve.
- Desde esta vista se ejecutan acciones según permisos.

Resultado esperado:

- Detalle cargado correctamente.
- Acciones visibles según rol.

---

### 6. Logout operador

Acción:

1. Cerrar sesión.

Puntos a mencionar:

- Logout limpia la sesión.
- Las rutas privadas quedan protegidas.
- El acceso depende de autenticación activa.

Resultado esperado:

- Usuario vuelve a pantalla inicial.
- No puede entrar a rutas privadas sin sesión.

---

### 7. Login como supervisor o manager

Acción:

1. Iniciar sesión como supervisor o manager.
2. Entrar al detalle del incidente abierto.

Puntos a mencionar:

- Roles de supervisión pueden hacer seguimiento.
- La navegación cambia según rol.
- El formulario de creación no está disponible para roles que no reportan incidentes.

Resultado esperado:

- Dashboard visible.
- Incidentes visible.
- Reportes visible.
- Acción de asignar técnico disponible si backend permite ese rol.

Nota:

Si el backend todavía no permite que `supervisor` asigne técnico, usar `manager` para la demo y aclarar que el permiso de supervisor queda como ajuste backend.

---

### 8. Asignar técnico

Acción:

1. En el detalle del incidente, seleccionar técnico.
2. Enviar asignación.

Puntos a mencionar:

- El técnico se obtiene desde usuarios reales del backend.
- Solo técnicos activos deberían aparecer.
- Al asignar, el incidente cambia a `En proceso`.
- Se registra responsable y fecha de asignación.

Resultado esperado:

- Asignación exitosa.
- Técnico visible en el detalle.
- Estado cambia a `En proceso`.

Endpoint involucrado:

```txt
PATCH /api/reportes/<id>/asignar/
```

---

### 9. Logout supervisor/manager

Acción:

1. Cerrar sesión.

Resultado esperado:

- Vuelve a pantalla inicial.
- Sesión anterior queda cerrada.

---

### 10. Login como técnico

Acción:

1. Iniciar sesión como técnico asignado.
2. Abrir el incidente asignado.

Puntos a mencionar:

- El técnico puede ver incidentes.
- La acción principal del técnico es resolver/cerrar.
- La UI evita mostrar acciones que no corresponden a su rol.

Resultado esperado:

- Técnico autenticado.
- Incidente asignado visible.
- Formulario de solución disponible.

---

### 11. Resolver incidente

Acción:

1. Completar solución aplicada.
2. Enviar cierre.

Texto sugerido:

```txt
Se revisó la cinta transportadora, se ajustó el sensor de parada y se verificó el funcionamiento durante el turno.
```

Puntos a mencionar:

- El cierre queda registrado en backend.
- El estado pasa a `Cerrado`.
- La solución queda visible en el detalle.
- Se conserva trazabilidad del incidente.

Resultado esperado:

- Incidente cerrado.
- Solución visible.
- Fecha de resolución visible si backend la devuelve.

Endpoint involucrado:

```txt
PATCH /api/reportes/<id>/resolver/
```

---

### 12. Mostrar dashboard

Acción:

1. Volver a `/dashboard`.

Puntos a mencionar:

- El dashboard resume el estado operativo.
- Permite visualizar cantidad de incidentes y estados.
- Puede evolucionar hacia métricas más avanzadas usando `/api/reportes/dashboard/`.

Resultado esperado:

- Dashboard carga correctamente.
- Métricas reflejan datos reales o derivados de reportes reales.

---

### 13. Mostrar reportes

Acción:

1. Entrar a `/reports`.

Puntos a mencionar:

- Reportes ayuda a identificar patrones.
- Métricas por área, tipo o estado ayudan a priorizar mejoras.
- Es una base para análisis operativo y toma de decisiones.

Resultado esperado:

- Reportes cargan correctamente.
- Si no hay suficientes datos, se muestra estado vacío claro.

---

## Cierre de demo

Mensaje sugerido:

OpsCore permite pasar de registros dispersos a un flujo centralizado de gestión de incidentes.

El MVP ya cubre el ciclo principal:

1. Reporte.
2. Seguimiento.
3. Asignación.
4. Resolución.
5. Persistencia.
6. Métricas iniciales.

Esto genera trazabilidad, mejora la visibilidad operativa y deja una base escalable para incorporar reportes más avanzados, análisis de causa raíz y métricas de tiempos de respuesta.

---

## Flujo resumido para presentar rápido

```txt
Login operador
→ Crear incidente
→ Ver listado
→ Ver detalle
→ Logout

Login supervisor/manager
→ Asignar técnico
→ Logout

Login técnico
→ Resolver incidente
→ Ver incidente cerrado

Mostrar dashboard/reportes
```

---

## Puntos técnicos para mencionar si preguntan

### Frontend

- Next.js App Router.
- React.
- Tailwind CSS v4.
- Componentes reutilizables.
- Rutas protegidas.
- Navegación filtrada por rol.
- Estados de carga/error/vacío.
- Consumo de API real.

### Backend

- Django REST Framework.
- Auth con cookies HttpOnly.
- Endpoints protegidos.
- Permisos por rol.
- Persistencia real de incidentes.

### Seguridad

- Tokens no se guardan en `localStorage`.
- Sesión gestionada con cookies HttpOnly.
- Backend mantiene autorización real.
- Frontend aplica guards de UX.

---

## Pendientes conocidos para mencionar con criterio

No presentarlos como fallas graves, sino como próximos ajustes del MVP.

- Ajuste final de permisos para que `supervisor` pueda asignar técnico si ese es el flujo definido.
- Confirmación de reglas finales para `manager` y `admin`.
- Mejora futura de dashboard usando endpoint específico `/api/reportes/dashboard/`.
- Potencial expansión de reportes por causa raíz, área y tiempos de resolución.
- Posible carga y visualización avanzada de adjuntos.

---

## Errores a evitar durante la demo

- No usar credenciales no confirmadas.
- No mostrar passwords reales en pantalla.
- No abrir DevTools salvo que sea necesario.
- No probar datos no validados en vivo.
- No depender de un usuario cuyo permiso backend todavía esté pendiente.
- No explicar detalles técnicos de CORS/cookies salvo que pregunten.
- No decir que el sistema está terminado; decir que es un MVP funcional.

---

## Checklist rápido antes de presentar

- [ ] Vercel Preview abre correctamente.
- [ ] Backend Render está despierto.
- [ ] Login funciona.
- [ ] Credenciales confirmadas.
- [ ] Hay al menos un técnico activo.
- [ ] Operador puede crear incidente.
- [ ] Manager puede asignar técnico.
- [ ] Técnico puede resolver incidente.
- [ ] Dashboard carga.
- [ ] Reportes carga.
- [ ] No hay errores visuales importantes.
