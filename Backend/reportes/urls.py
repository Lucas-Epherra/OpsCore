from django.urls import path
from .views import (
    ReporteListCreateView, ReporteDetailView,
    AsignarReporteView, ResolverReporteView,
    SubirArchivoView, DashboardView,
    AreaListView, TipoIncidenteListView, CausaRaizListView,
    NotificacionListView, MarcarNotificacionLeidaView,
)

urlpatterns = [
    path('reportes/', ReporteListCreateView.as_view()),
    path('reportes/<int:pk>/', ReporteDetailView.as_view()),
    path('reportes/<int:pk>/asignar/', AsignarReporteView.as_view()),
    path('reportes/<int:pk>/resolver/', ResolverReporteView.as_view()),
    path('reportes/<int:pk>/adjuntos/', SubirArchivoView.as_view()),
    path('reportes/dashboard/', DashboardView.as_view()),

    path('areas/', AreaListView.as_view()),
    path('tipos-incidente/', TipoIncidenteListView.as_view()),
    path('causas-raiz/', CausaRaizListView.as_view()),

    path('notificaciones/', NotificacionListView.as_view()),
    path('notificaciones/<int:pk>/', MarcarNotificacionLeidaView.as_view()),
]