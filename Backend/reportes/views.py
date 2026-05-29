from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from usuarios.permissions import EsManager, EsSupervisorOManager, EsTecnico
from .models import (
    Area,
    ArchivoAdjunto,
    CausaRaiz,
    HistorialReporte,
    Notificacion,
    Reporte,
    TipoIncidente,
)
from .serializers import (
    AreaSerializer,
    ArchivoAdjuntoSerializer,
    AsignarReporteSerializer,
    CausaRaizSerializer,
    NotificacionSerializer,
    ReporteCreateSerializer,
    ReporteDetailSerializer,
    ReporteListSerializer,
    ResolverReporteSerializer,
    TipoIncidenteSerializer,
)


class AreaListView(generics.ListAPIView):
    queryset = Area.objects.all()
    serializer_class = AreaSerializer
    permission_classes = [permissions.IsAuthenticated]


class TipoIncidenteListView(generics.ListAPIView):
    queryset = TipoIncidente.objects.all()
    serializer_class = TipoIncidenteSerializer
    permission_classes = [permissions.IsAuthenticated]


class CausaRaizListView(generics.ListAPIView):
    queryset = CausaRaiz.objects.all()
    serializer_class = CausaRaizSerializer
    permission_classes = [permissions.IsAuthenticated]


class ReporteListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ReporteCreateSerializer

        return ReporteListSerializer

    def get_queryset(self):
        user = self.request.user

        queryset = Reporte.objects.select_related(
            "area",
            "tipo_incidente",
            "reportado_por",
            "asignado_a",
            "causa_raiz",
        ).order_by("-fecha_reporte")

        if user.rol == "operador":
            return queryset.filter(reportado_por=user)

        if user.rol == "tecnico":
            return queryset.filter(asignado_a=user)

        return queryset

    def perform_create(self, serializer):
        if self.request.user.rol != "operador":
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("Solo los operadores pueden crear reportes.")

        from usuarios.models import Usuario

        tecnico = (
            Usuario.objects.filter(
                rol="tecnico",
                activo=True,
                area=self.request.user.area,
            ).first()
            or Usuario.objects.filter(rol="tecnico", activo=True).first()
        )

        reporte = serializer.save(
            reportado_por=self.request.user,
            asignado_a=tecnico,
            fecha_asignacion=timezone.now() if tecnico else None,
        )

        HistorialReporte.objects.create(
            reporte=reporte,
            usuario=self.request.user,
            accion="creado",
            comentario="Reporte creado.",
        )


class ReporteDetailView(generics.RetrieveAPIView):
    queryset = (
        Reporte.objects.select_related(
            "area",
            "tipo_incidente",
            "causa_raiz",
            "reportado_por",
            "asignado_a",
        )
        .prefetch_related("historial", "archivos")
    )
    serializer_class = ReporteDetailSerializer
    permission_classes = [permissions.IsAuthenticated]


class AsignarReporteView(APIView):
    permission_classes = [permissions.IsAuthenticated, EsSupervisorOManager]

    def patch(self, request, pk):
        try:
            reporte = Reporte.objects.select_related(
                "area",
                "tipo_incidente",
                "reportado_por",
                "asignado_a",
                "causa_raiz",
            ).get(pk=pk)
        except Reporte.DoesNotExist:
            return Response(
                {"detail": "Reporte no encontrado."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AsignarReporteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        tecnico = serializer.validated_data["asignado_a"]

        reporte.asignado_a = tecnico
        reporte.estado = "en_proceso"
        reporte.fecha_asignacion = timezone.now()
        reporte.save(
            update_fields=[
                "asignado_a",
                "estado",
                "fecha_asignacion",
            ]
        )

        HistorialReporte.objects.create(
            reporte=reporte,
            usuario=request.user,
            accion="asignado",
            comentario=f"Asignado a {tecnico.nombre}.",
        )

        reporte = Reporte.objects.select_related(
            "area",
            "tipo_incidente",
            "reportado_por",
            "asignado_a",
            "causa_raiz",
        ).get(pk=reporte.pk)

        return Response(ReporteDetailSerializer(reporte).data)


class ResolverReporteView(APIView):
    permission_classes = [permissions.IsAuthenticated, EsTecnico]

    def patch(self, request, pk):
        try:
            reporte = Reporte.objects.select_related(
                "area",
                "tipo_incidente",
                "reportado_por",
                "asignado_a",
                "causa_raiz",
            ).get(pk=pk, asignado_a=request.user)
        except Reporte.DoesNotExist:
            return Response(
                {"detail": "Reporte no encontrado o no asignado al técnico actual."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ResolverReporteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        reporte.solucion = serializer.validated_data["solucion"]
        reporte.estado = "cerrado"
        reporte.fecha_resolucion = timezone.now()
        reporte.tiempo_resolucion = reporte.fecha_resolucion - reporte.fecha_reporte

        if serializer.validated_data.get("causa_raiz"):
            reporte.causa_raiz = serializer.validated_data["causa_raiz"]

        reporte.save(
            update_fields=[
                "solucion",
                "estado",
                "fecha_resolucion",
                "tiempo_resolucion",
                "causa_raiz",
            ]
        )

        HistorialReporte.objects.create(
            reporte=reporte,
            usuario=request.user,
            accion="cerrado",
            comentario=serializer.validated_data["solucion"],
        )

        reporte = Reporte.objects.select_related(
            "area",
            "tipo_incidente",
            "reportado_por",
            "asignado_a",
            "causa_raiz",
        ).get(pk=reporte.pk)

        return Response(ReporteDetailSerializer(reporte).data)


class SubirArchivoView(generics.CreateAPIView):
    serializer_class = ArchivoAdjuntoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        reporte = Reporte.objects.get(pk=self.kwargs["pk"])
        serializer.save(reporte=reporte)


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated, EsManager]

    def get(self, request):
        from django.db.models import Count

        total = Reporte.objects.count()
        abiertos = Reporte.objects.filter(estado="abierto").count()
        en_proceso = Reporte.objects.filter(estado="en_proceso").count()
        cerrados = Reporte.objects.filter(estado="cerrado").count()

        recientes = (
            Reporte.objects.select_related(
                "area",
                "tipo_incidente",
                "asignado_a",
                "reportado_por",
                "causa_raiz",
            )
            .order_by("-fecha_reporte")[:10]
        )

        recientes_data = [
            {
                "id": reporte.id,
                "titulo": reporte.titulo,
                "descripcion": reporte.descripcion,
                "estado": reporte.estado,
                "area": reporte.area.nombre if reporte.area else None,
                "tipo": (
                    reporte.tipo_incidente.nombre
                    if reporte.tipo_incidente
                    else reporte.otro_tipo
                ),
                "prioridad": reporte.prioridad,
                "responsable": (
                    reporte.asignado_a.nombre
                    if reporte.asignado_a
                    else "Sin asignar"
                ),
                "fecha_reporte": reporte.fecha_reporte,
                "fecha_asignacion": reporte.fecha_asignacion,
                "fecha_resolucion": reporte.fecha_resolucion,
                "tiempo_resolucion": reporte.tiempo_resolucion,
                "causa_raiz": (
                    reporte.causa_raiz.nombre
                    if reporte.causa_raiz
                    else None
                ),
            }
            for reporte in recientes
        ]

        causas_frecuentes = (
            Reporte.objects.filter(causa_raiz__isnull=False)
            .values("causa_raiz__nombre")
            .annotate(cantidad=Count("id"))
            .order_by("-cantidad")[:5]
        )

        return Response(
            {
                "metricas": {
                    "total": total,
                    "abiertos": abiertos,
                    "en_proceso": en_proceso,
                    "cerrados": cerrados,
                },
                "incidentes_recientes": recientes_data,
                "causas_frecuentes": list(causas_frecuentes),
            }
        )


class NotificacionListView(generics.ListAPIView):
    serializer_class = NotificacionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notificacion.objects.filter(usuario=self.request.user).order_by(
            "leida",
            "-fecha",
        )


class MarcarNotificacionLeidaView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        notif = Notificacion.objects.get(pk=pk, usuario=request.user)
        notif.leida = True
        notif.save(update_fields=["leida"])

        return Response({"ok": True})