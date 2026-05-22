from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from usuarios.permissions import EsOperador, EsSupervisorOManager, EsTecnico, EsManager
from .models import Reporte, Area, TipoIncidente, CausaRaiz, HistorialReporte, ArchivoAdjunto, Notificacion
from .serializers import (
    ReporteListSerializer, ReporteDetailSerializer, ReporteCreateSerializer,
    AsignarReporteSerializer, ResolverReporteSerializer,
    AreaSerializer, TipoIncidenteSerializer, CausaRaizSerializer,
    ArchivoAdjuntoSerializer, NotificacionSerializer,
)


# ── Catálogos ──────────────────────────────────────────────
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


# ── Reportes ───────────────────────────────────────────────
class ReporteListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ReporteCreateSerializer
        return ReporteListSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Reporte.objects.select_related('area', 'tipo_incidente', 'reportado_por', 'asignado_a')

        if user.rol == 'operador':
            return qs.filter(reportado_por=user)
        if user.rol == 'tecnico':
            return qs.filter(asignado_a=user)
        if user.rol == 'supervisor':
            return qs.filter(area=user.area)
        # manager ve todo
        return qs.all()

    def perform_create(self, serializer):
        if self.request.user.rol != 'operador':
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Solo los operadores pueden crear reportes.")

        from usuarios.models import Usuario
        tecnico = Usuario.objects.filter(
            rol='tecnico', activo=True, area=self.request.user.area
        ).first() or Usuario.objects.filter(rol='tecnico', activo=True).first()

        reporte = serializer.save(
            reportado_por=self.request.user,
            asignado_a=tecnico,
            fecha_asignacion=timezone.now() if tecnico else None,
        )
        HistorialReporte.objects.create(
            reporte=reporte,
            usuario=self.request.user,
            accion='creado',
            comentario='Reporte creado.',
        )


class ReporteDetailView(generics.RetrieveAPIView):
    queryset = Reporte.objects.select_related(
        'area', 'tipo_incidente', 'causa_raiz', 'reportado_por', 'asignado_a'
    ).prefetch_related('historial', 'archivos')
    serializer_class = ReporteDetailSerializer
    permission_classes = [permissions.IsAuthenticated]


class AsignarReporteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        if request.user.rol not in ['supervisor', 'manager']:
            return Response(
                {"detail": "Solo supervisores o managers pueden asignar reportes."},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            reporte = Reporte.objects.get(pk=pk)
        except Reporte.DoesNotExist:
            return Response({"detail": "Reporte no encontrado."}, status=status.HTTP_404_NOT_FOUND)

        serializer = AsignarReporteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        tecnico = serializer.validated_data['asignado_a']
        reporte.asignado_a = tecnico
        reporte.estado = 'en_proceso'
        reporte.fecha_asignacion = timezone.now()
        reporte.save()

        HistorialReporte.objects.create(
            reporte=reporte,
            usuario=request.user,
            accion='asignado',
            comentario=f'Asignado a {tecnico.nombre}.',
        )
        return Response(ReporteDetailSerializer(reporte).data)


class ResolverReporteView(APIView):
    permission_classes = [permissions.IsAuthenticated, EsTecnico]

    def patch(self, request, pk):
        reporte = Reporte.objects.get(pk=pk, asignado_a=request.user)
        serializer = ResolverReporteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        reporte.solucion = serializer.validated_data['solucion']
        reporte.estado = 'cerrado'
        reporte.fecha_resolucion = timezone.now()
        reporte.tiempo_resolucion = reporte.fecha_resolucion - reporte.fecha_reporte
        if serializer.validated_data.get('causa_raiz'):
            reporte.causa_raiz = serializer.validated_data['causa_raiz']
        reporte.save()

        HistorialReporte.objects.create(
            reporte=reporte,
            usuario=request.user,
            accion='cerrado',
            comentario=serializer.validated_data['solucion'],
        )
        return Response(ReporteDetailSerializer(reporte).data)


class SubirArchivoView(generics.CreateAPIView):
    serializer_class = ArchivoAdjuntoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        reporte = Reporte.objects.get(pk=self.kwargs['pk'])
        serializer.save(reporte=reporte)


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated, EsManager]

    def get(self, request):
        from django.db.models import Count

        # Métricas de estado
        total = Reporte.objects.count()
        abiertos = Reporte.objects.filter(estado='abierto').count()
        en_proceso = Reporte.objects.filter(estado='en_proceso').count()
        cerrados = Reporte.objects.filter(estado='cerrado').count()

        # Incidentes recientes (últimos 10)
        recientes = Reporte.objects.select_related(
            'area', 'tipo_incidente', 'asignado_a'
        ).order_by('-fecha_reporte')[:10]

        recientes_data = [
            {
                'id': r.id,
                'titulo': r.titulo,
                'descripcion': r.descripcion,
                'estado': r.estado,
                'area': r.area.nombre if r.area else None,
                'tipo': r.tipo_incidente.nombre if r.tipo_incidente else None,
                'prioridad': r.prioridad,
                'responsable': r.asignado_a.nombre if r.asignado_a else 'Sin asignar',
                'fecha_reporte': r.fecha_reporte,
            }
            for r in recientes
        ]

        # Causas raíz frecuentes
        causas_frecuentes = Reporte.objects.filter(
            causa_raiz__isnull=False
        ).values('causa_raiz__nombre').annotate(
            cantidad=Count('id')
        ).order_by('-cantidad')[:5]

        return Response({
            'metricas': {
                'total': total,
                'abiertos': abiertos,
                'en_proceso': en_proceso,
                'cerrados': cerrados,
            },
            'incidentes_recientes': recientes_data,
            'causas_frecuentes': list(causas_frecuentes),
        })


# Notificaciones 
class NotificacionListView(generics.ListAPIView):
    serializer_class = NotificacionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notificacion.objects.filter(
            usuario=self.request.user
        ).order_by('leida', '-fecha')


class MarcarNotificacionLeidaView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        notif = Notificacion.objects.get(pk=pk, usuario=request.user)
        notif.leida = True
        notif.save()
        return Response({'ok': True})