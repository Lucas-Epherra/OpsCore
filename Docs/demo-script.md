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

## Estado técnico para mencionar solo si preguntan

- Frontend desplegado en Vercel.
- Backend Django REST Framework desplegado en Render.
- Autenticación real con cookies HttpOnly.
- En producción, las requests del navegador pasan por el proxy interno de Next en `/api/backend/*`.
- El proxy evita problemas de cookies cross-site en mobile.
- La app funciona en desktop y mobile.
- En mobile/tablet la navegación está disponible desde el menú hamburguesa.

No dedicar demasiado tiempo a esto durante la demo salvo que lo pregunten.

---

## Roles usados en la demo

### Operador

Responsable de reportar incidentes.

Acciones:

- Inicia sesión.
- Crea un incidente.
- Consulta incidentes.

### Supervisor

Responsable de seguimiento operativo.

Acciones:

- Inicia sesión.
- Visualiza incidentes.
- Asigna técnico.
- Consulta reportes.

### Manager

Responsable de control general.

Acciones:

- Inicia sesión.
- Visualiza incidentes.
- Asigna técnico.
- Consulta dashboard/reportes.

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
- El formulario permite mostrar/ocultar contraseña para mejorar UX mobile.

---

### 2. Login como operador

Acción:

1. Iniciar sesión como operador.
2. Mostrar redirección a `/dashboard`.

Puntos a mencionar:

- El usuario queda autenticado.
- Se muestra su rol.
- La navegación se adapta a sus permisos.
- En mobile/tablet la navegación se abre desde la hamburguesa.

Resultado esperado:

- Dashboard visible.
- En desktop, sidebar con opciones de operador.
- En mobile, drawer con opciones de operador.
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
- Incidente visible en listado.
- Estado inicial abierto.

---

### 4. Login como supervisor

Acción:

1. Cerrar sesión como operador.
2. Iniciar sesión como supervisor.
3. Abrir el incidente creado.
4. Asignar técnico.

Puntos a mencionar:

- El supervisor tiene permisos de seguimiento.
- El selector de técnicos usa el endpoint dedicado de técnicos activos.
- La asignación queda persistida en backend.

Resultado esperado:

- Técnicos disponibles cargan correctamente.
- El supervisor asigna técnico.
- El incidente cambia a `En proceso`.
- El técnico asignado se muestra en el detalle.

---

### 5. Login como técnico

Acción:

1. Cerrar sesión como supervisor.
2. Iniciar sesión como técnico asignado.
3. Abrir el incidente.
4. Registrar solución.
5. Resolver/cerrar.

Solución sugerida:

```txt
Se revisó la cinta, se ajustó el sensor de parada y se verificó funcionamiento durante el turno.
```

Puntos a mencionar:

- El técnico registra la solución aplicada.
- El incidente queda cerrado/resuelto.
- La trazabilidad queda disponible para revisión.

Resultado esperado:

- Incidente cerrado.
- Solución visible en detalle.
- Estado final persiste después de recargar.

---

### 6. Revisión como supervisor o manager

Acción:

1. Iniciar sesión como supervisor o manager.
2. Abrir dashboard/reportes.
3. Revisar listado y estado final.

Puntos a mencionar:

- La gestión deja de depender de WhatsApp o papel.
- Cada incidente tiene responsable y estado.
- El sistema permite revisar trazabilidad y apoyar decisiones operativas.

---

## Flujo completo resumido

```txt
Operador crea incidente
→ Supervisor asigna técnico
→ Técnico resuelve
→ Supervisor / Manager revisa trazabilidad
```

---

## Checklist antes de presentar

- [ ] Login funciona en desktop.
- [ ] Login funciona en mobile.
- [ ] Mostrar/ocultar contraseña funciona.
- [ ] Menú hamburguesa funciona en mobile/tablet.
- [ ] Operador puede crear incidente.
- [ ] Supervisor puede asignar técnico.
- [ ] Técnico puede resolver incidente.
- [ ] Dashboard/reportes cargan.
- [ ] No hay errores CORS.
- [ ] Network muestra requests a `/api/backend/*`.
- [ ] No hay requests directas del browser a Render.

---

## Frase de cierre

OpsCore demuestra cómo un flujo operativo informal puede transformarse en un proceso trazable, asignable y medible, usando una aplicación web simple, mobile-first y conectada a backend real.
