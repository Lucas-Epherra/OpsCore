from rest_framework import serializers

from .models import (
    Area,
    ArchivoAdjunto,
    CausaRaiz,
    HistorialReporte,
    Notificacion,
    Reporte,
    TipoIncidente,
)


class AreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Area
        fields = ["id", "nombre", "descripcion"]


class TipoIncidenteSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoIncidente
        fields = ["id", "nombre", "descripcion"]


class CausaRaizSerializer(serializers.ModelSerializer):
    class Meta:
        model = CausaRaiz
        fields = ["id", "nombre", "descripcion"]


class HistorialReporteSerializer(serializers.ModelSerializer):
    usuario_nombre = serializers.CharField(source="usuario.nombre", read_only=True)

    class Meta:
        model = HistorialReporte
        fields = ["id", "accion", "comentario", "fecha", "usuario_nombre"]


class ArchivoAdjuntoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArchivoAdjunto
        fields = ["id", "archivo", "tipo", "fecha_subida"]


class ReporteListSerializer(serializers.ModelSerializer):
    area_nombre = serializers.CharField(source="area.nombre", read_only=True)
    tipo_incidente_nombre = serializers.CharField(
        source="tipo_incidente.nombre",
        read_only=True,
    )
    reportado_por_nombre = serializers.CharField(
        source="reportado_por.nombre",
        read_only=True,
    )
    asignado_a_nombre = serializers.CharField(
        source="asignado_a.nombre",
        read_only=True,
    )
    causa_raiz_nombre = serializers.CharField(
        source="causa_raiz.nombre",
        read_only=True,
    )

    class Meta:
        model = Reporte
        fields = [
            "id",
            "titulo",
            "descripcion",
            "tipo_incidente",
            "tipo_incidente_nombre",
            "otro_tipo",
            "area",
            "area_nombre",
            "prioridad",
            "estado",
            "turno",
            "sector_ubicacion",
            "reportado_por",
            "reportado_por_nombre",
            "asignado_a",
            "asignado_a_nombre",
            "fecha_reporte",
            "fecha_asignacion",
            "fecha_resolucion",
            "tiempo_resolucion",
            "causa_raiz",
            "causa_raiz_nombre",
            "solucion",
        ]


class ReporteDetailSerializer(serializers.ModelSerializer):
    area_nombre = serializers.CharField(source="area.nombre", read_only=True)
    tipo_incidente_nombre = serializers.CharField(
        source="tipo_incidente.nombre",
        read_only=True,
    )
    reportado_por_nombre = serializers.CharField(
        source="reportado_por.nombre",
        read_only=True,
    )
    asignado_a_nombre = serializers.CharField(
        source="asignado_a.nombre",
        read_only=True,
    )
    causa_raiz_nombre = serializers.CharField(
        source="causa_raiz.nombre",
        read_only=True,
    )
    historial = HistorialReporteSerializer(many=True, read_only=True)
    archivos = ArchivoAdjuntoSerializer(many=True, read_only=True)

    class Meta:
        model = Reporte
        fields = "__all__"


class ReporteCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reporte
        fields = [
            "titulo",
            "descripcion",
            "tipo_incidente",
            "otro_tipo",
            "area",
            "prioridad",
            "turno",
            "sector_ubicacion",
        ]

    def validate_descripcion(self, value):
        if len(value) < 15:
            raise serializers.ValidationError(
                "La descripción debe tener al menos 15 caracteres."
            )

        return value

    def validate(self, data):
        if data.get("tipo_incidente") and data["tipo_incidente"].nombre.lower() == "otro":
            if not data.get("otro_tipo"):
                raise serializers.ValidationError(
                    "Debe especificar el tipo de incidente."
                )

        return data


class AsignarReporteSerializer(serializers.Serializer):
    asignado_a = serializers.IntegerField()

    def validate_asignado_a(self, value):
        from usuarios.models import Usuario

        try:
            tecnico = Usuario.objects.get(id=value, rol="tecnico", activo=True)
        except Usuario.DoesNotExist:
            raise serializers.ValidationError(
                "El usuario no existe o no es técnico activo."
            )

        return tecnico


class ResolverReporteSerializer(serializers.Serializer):
    solucion = serializers.CharField(min_length=10)
    causa_raiz = serializers.IntegerField(required=False)

    def validate_causa_raiz(self, value):
        try:
            return CausaRaiz.objects.get(id=value)
        except CausaRaiz.DoesNotExist:
            raise serializers.ValidationError("Causa raíz no encontrada.")


class NotificacionSerializer(serializers.ModelSerializer):
    reporte_titulo = serializers.CharField(source="reporte.titulo", read_only=True)

    class Meta:
        model = Notificacion
        fields = ["id", "mensaje", "leida", "fecha", "reporte", "reporte_titulo"]