from django.urls import path
from .views import (
    UsuarioListCreateView, UsuarioDetailView, MiPerfilView,
    LoginView, LogoutView, MeView, TecnicosDisponiblesView  
)

urlpatterns = [
    path('usuarios/', UsuarioListCreateView.as_view()),
    path('usuarios/tecnicos/', TecnicosDisponiblesView.as_view()),
    path('usuarios/<int:pk>/', UsuarioDetailView.as_view()),
    path('usuarios/me/', MiPerfilView.as_view()),
]