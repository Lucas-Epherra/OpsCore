from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Usuario
from .serializers import UsuarioSerializer, UsuarioCreateSerializer, UsuarioPerfilSerializer
from .permissions import EsManager
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers_auth import CustomTokenObtainPairSerializer

class UsuarioListCreateView(generics.ListCreateAPIView):
    queryset = Usuario.objects.all().select_related('area')
    permission_classes = [permissions.IsAuthenticated, EsManager]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return UsuarioCreateSerializer
        return UsuarioSerializer


class UsuarioDetailView(generics.RetrieveUpdateAPIView):
    queryset = Usuario.objects.all().select_related('area')
    serializer_class = UsuarioSerializer
    permission_classes = [permissions.IsAuthenticated, EsManager]


class MiPerfilView(generics.RetrieveUpdateAPIView):
    serializer_class = UsuarioPerfilSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
    
class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            pass  # Si el token ya expiró, igual cerramos sesión
        return Response({"mensaje": "Sesión cerrada correctamente."})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            'id': user.id,
            'nombre': user.nombre,
            'email': user.email,
            'rol': user.rol,
            'area_id': user.area_id,
            'area_nombre': user.area.nombre if user.area else None,
            'activo': user.activo,
        })