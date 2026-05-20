from django.db import models


class Area(models.Model):
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)  # ← faltaba

    def __str__(self):
        return self.nombre


class TipoIncidente(models.Model):  # ← nuevo: reemplaza los choices hardcodeados
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nombre


class CausaRaiz(models.Model):  # ← nuevo
    CATEGORIAS = [
        ("humano", "Factor humano"),
        ("equipo", "Falla de equipo"),
        ("proceso", "Falla de proceso"),
        ("material", "Material defectuoso"),
        ("entorno", "Condiciones del entorno"),
        ("otro", "Otro"),
    ]

    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    categoria = models.CharField(max_length=50, choices=CATEGORIAS, blank=True)

    def __str__(self):
        return self.nombre


class Reporte(models.Model):
    PRIORIDADES = [
        ("baja", "Baja"),
        ("media", "Media"),
        ("alta", "Alta"),
        ("critica", "Crítica"),
    ]

    TURNOS = [
        ("manana", "Mañana"),
        ("tarde", "Tarde"),
        ("noche", "Noche"),
    ]

    ESTADOS = [
        ("abierto", "Abierto"),
        ("en_proceso", "En proceso"),
        ("cerrado", "Cerrado"),
    ]

    titulo = models.CharField(max_length=150)
    descripcion = models.TextField(max_length=500)

    tipo_incidente = models.ForeignKey(  # ← ahora es FK, no choices
        TipoIncidente,
        on_delete=models.PROTECT,
        related_name="reportes",
        null=True,
        blank=True
    )
    otro_tipo = models.CharField(max_length=100, blank=True, null=True)  # por si eligen "otro"

    area = models.ForeignKey(
        Area,
        on_delete=models.PROTECT,
        related_name="reportes"
    )
    prioridad = models.CharField(max_length=20, choices=PRIORIDADES)
    estado = models.CharField(max_length=20, choices=ESTADOS, default="abierto")

    turno = models.CharField(max_length=20, choices=TURNOS)
    sector_ubicacion = models.CharField(max_length=150, null=True, blank=True)

    reportado_por = models.ForeignKey(
        'usuarios.Usuario',
        on_delete=models.SET_NULL,
        related_name="reportes_realizados",
        null=True,
        blank=True
    )
    asignado_a = models.ForeignKey(
        'usuarios.Usuario',
        on_delete=models.SET_NULL,
        related_name="reportes_asignados",
        null=True,
        blank=True
    )

    fecha_reporte = models.DateTimeField(auto_now_add=True)
    fecha_asignacion = models.DateTimeField(null=True, blank=True)   # ← nuevo
    fecha_resolucion = models.DateTimeField(null=True, blank=True)   # ← nuevo
    tiempo_resolucion = models.DurationField(null=True, blank=True)  # ← nuevo: se calcula al cerrar

    causa_raiz = models.ForeignKey(   # ← nuevo
        CausaRaiz,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reportes"
    )
    solucion = models.TextField(blank=True, null=True)  # ← nuevo: el técnico completa al cerrar

    def __str__(self):
        return self.titulo


class HistorialReporte(models.Model):  # ← nuevo: trazabilidad completa
    ACCIONES = [
        ("creado", "Creado"),
        ("asignado", "Asignado"),
        ("en_proceso", "Puesto en proceso"),
        ("comentario", "Comentario añadido"),
        ("cerrado", "Cerrado"),
        ("reabierto", "Reabierto"),
    ]

    reporte = models.ForeignKey(
        Reporte,
        on_delete=models.CASCADE,
        related_name="historial"
    )
    usuario = models.ForeignKey(
        'usuarios.Usuario',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="acciones_historial"
    )
    accion = models.CharField(max_length=50, choices=ACCIONES)
    comentario = models.TextField(blank=True, null=True)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha']

    def __str__(self):
        return f"{self.reporte} - {self.accion}"


class ArchivoAdjunto(models.Model):  # ← nuevo: fotos desde el celular
    TIPOS = [
        ("imagen", "Imagen"),
        ("video", "Video"),
        ("documento", "Documento"),
        ("otro", "Otro"),
    ]

    reporte = models.ForeignKey(
        Reporte,
        on_delete=models.CASCADE,
        related_name="archivos"
    )
    archivo = models.FileField(upload_to="adjuntos/reportes/")
    tipo = models.CharField(max_length=20, choices=TIPOS, blank=True)
    fecha_subida = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Adjunto de {self.reporte}"


class Notificacion(models.Model):  # ← nuevo
    usuario = models.ForeignKey(
        'usuarios.Usuario',
        on_delete=models.CASCADE,
        related_name="notificaciones"
    )
    reporte = models.ForeignKey(
        Reporte,
        on_delete=models.CASCADE,
        related_name="notificaciones"
    )
    mensaje = models.TextField()
    leida = models.BooleanField(default=False)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha']

    def __str__(self):
        return f"Notif → {self.usuario} | {self.reporte}"