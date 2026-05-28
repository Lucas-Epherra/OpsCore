# OpsCore — Demo Script

## Objetivo

Mostrar cómo OpsCore centraliza el flujo de incidentes operativos:

```txt
Operador reporta
→ Supervisor revisa y asigna
→ Técnico resuelve
→ Manager analiza métricas
```

La demo debe enfocarse en valor de producto:

- Trazabilidad completa.
- Estados claros.
- Responsables definidos.
- Menos dependencia de WhatsApp, papel o planillas.
- Métricas iniciales para mejora continua.

---

## Pitch inicial

OpsCore es una web app para gestión de incidentes operativos.

Permite que un operador reporte una falla desde el celular, que un supervisor asigne un técnico responsable, que el técnico registre la solución aplicada y que el manager revise indicadores semanales para detectar patrones y tiempos de resolución.

---

## Contexto del problema

En entornos operativos o industriales, los incidentes suelen registrarse de forma informal.

Problemas comunes:

- Información dispersa.
- Falta de seguimiento.
- Responsables poco claros.
- Dificultad para saber el estado real de un incidente.
- Poca trazabilidad para supervisión.
- Métricas difíciles de obtener.

OpsCore propone un flujo simple, centralizado y trazable.

---

## Estado técnico

Mencionar solo si preguntan:

- Frontend desplegado en Vercel.
- Backend Django REST Framework desplegado en Render.
- Autenticación real con cookies HttpOnly.
- Requests del navegador mediante proxy interno de Next.js en `/api/backend/*`.
- Navegación desktop y mobile filtrada por rol.
- App funcional en desktop, tablet y mobile.

---

## Roles de demo

| Rol | Función | Acceso principal |
| --- | --- | --- |
| Operador | Reporta incidentes | `/incidents/new` |
| Supervisor | Gestiona y asigna | `/incidents`, `/dashboard` |
| Técnico | Resuelve incidentes asignados | `/incidents`, `/dashboard` |
| Manager | Analiza métricas y trazabilidad | `/dashboard`, `/incidents`, `/reports` |

---

## Flujo recomendado

### 1. Login / acceso

Mostrar la pantalla inicial.

Puntos a mencionar:

- Acceso restringido a usuarios registrados.
- Login real conectado al backend.
- Sesión gestionada con cookies HttpOnly.
- Redirección según rol.
- Navegación adaptada al rol en desktop y mobile.

Redirecciones esperadas:

```txt
operador   → /incidents/new
supervisor → /incidents
tecnico    → /incidents
manager    → /dashboard
```

---

### 2. Operador crea incidente

Acción:

1. Iniciar sesión como operador.
2. Confirmar redirección a `/incidents/new`.
3. Completar el formulario.
4. Enviar el reporte.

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

- El operador solo tiene acceso al formulario de reporte.
- El incidente se guarda en backend.
- El estado inicial queda como abierto.
- El reporte queda disponible para seguimiento del supervisor.

Resultado esperado:

- Incidente creado correctamente.
- Sin uso de persistencia local.
- El operador no ve dashboard, listado ni reportes.

---

### 3. Supervisor revisa y asigna

Acción:

1. Cerrar sesión como operador.
2. Iniciar sesión como supervisor.
3. Confirmar redirección a `/incidents`.
4. Ver alerta interna de incidente abierto.
5. Abrir el detalle.
6. Asignar técnico.

Puntos a mencionar:

- El supervisor ve incidentes y alertas operativas.
- El selector usa técnicos activos del backend.
- La asignación persiste en backend.
- El incidente pasa a estado operativo de seguimiento.

Resultado esperado:

- Técnico asignado visible.
- Estado actualizado.
- El supervisor no ve opción de reportar incidente.
- El supervisor no cierra incidentes como técnico.

---

### 4. Técnico resuelve

Acción:

1. Cerrar sesión como supervisor.
2. Iniciar sesión como técnico asignado.
3. Confirmar redirección a `/incidents`.
4. Ver alerta interna de asignación pendiente.
5. Abrir incidente asignado.
6. Registrar solución.
7. Cerrar incidente.

Solución sugerida:

```txt
Se revisó la cinta, se ajustó el sensor de parada y se verificó funcionamiento durante el turno.
```

Puntos a mencionar:

- El técnico ve incidentes asignados.
- Las alertas muestran tareas pendientes.
- El técnico registra la solución aplicada.
- El sistema conserva historial y tiempo de resolución.

Resultado esperado:

- Incidente cerrado.
- Solución visible en detalle.
- Tiempo de resolución visible.
- Estado final persiste después de recargar.

---

### 5. Manager revisa métricas

Acción:

1. Cerrar sesión como técnico.
2. Iniciar sesión como manager.
3. Confirmar redirección a `/dashboard`.
4. Revisar resumen semanal.
5. Revisar listado/detalle en modo lectura.
6. Abrir `/reports` si se quiere mostrar análisis adicional.

Puntos a mencionar:

- El manager no crea, no asigna y no cierra incidentes.
- Su función es supervisar trazabilidad y métricas.
- El dashboard muestra incidentes creados, abiertos, resueltos y promedio de resolución.
- También agrupa por área, tipo y causa raíz cuando el backend provee datos.

Resultado esperado:

- Resumen semanal visible.
- Promedio de resolución visible si hay incidentes cerrados con datos.
- Causa raíz puede figurar como “Sin causa raíz registrada” si el catálogo backend está vacío.

---

## Funcionalidades a destacar

### Alertas internas MVP

No son push, email ni realtime.

Son alertas visibles dentro del sistema según el estado actual:

- Supervisor: incidentes abiertos que requieren revisión/asignación.
- Técnico: incidentes asignados pendientes de resolución.

### Tiempo de resolución

El sistema muestra tiempo de resolución cuando el backend entrega:

```txt
fecha_reporte
fecha_resolucion
tiempo_resolucion
```

### Causa raíz

La UI está preparada para mostrar causa raíz, pero actualmente depende de backend/datos:

- `GET /api/causas-raiz/` existe.
- El catálogo puede estar vacío.
- Si no hay datos, el dashboard muestra “Sin causa raíz registrada”.

---

## Checklist antes de presentar

- [ ] Producción abre correctamente.
- [ ] Login funciona en desktop.
- [ ] Login funciona en mobile.
- [ ] Mostrar/ocultar contraseña funciona.
- [ ] Menú hamburguesa funciona en mobile/tablet.
- [ ] Operador redirige a `/incidents/new`.
- [ ] Operador puede crear incidente.
- [ ] Supervisor redirige a `/incidents`.
- [ ] Supervisor ve alerta y asigna técnico.
- [ ] Técnico redirige a `/incidents`.
- [ ] Técnico ve alerta de asignación.
- [ ] Técnico puede cerrar incidente asignado.
- [ ] Manager redirige a `/dashboard`.
- [ ] Manager ve resumen semanal.
- [ ] Tiempo de resolución aparece en detalle.
- [ ] Navegación respeta permisos por rol.
- [ ] Network usa `/api/backend/*`.
- [ ] No hay errores CORS.
- [ ] El browser no llama directo a Render.

---

## Cierre sugerido

OpsCore demuestra cómo un flujo informal de incidentes puede transformarse en un proceso trazable, asignable y medible.

El MVP ya cubre el ciclo principal: reporte, asignación, resolución y análisis operativo inicial.
