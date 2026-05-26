from django.conf import settings
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Usuario
from .serializers import UsuarioSerializer, UsuarioCreateSerializer, UsuarioPerfilSerializer
from .permissions import EsManager, EsSupervisorOManager
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers_auth import CustomTokenObtainPairSerializer
from django.middleware.csrf import get_token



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
    

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CustomTokenObtainPairSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        response = Response({
            "usuario": data["usuario"]
        })

        # Seteamos las cookies HttpOnly
        is_production = not settings.DEBUG
        response.set_cookie(
            key='access_token',
            value=data['access'],
            httponly=True,
            secure=is_production,
            samesite='None' if is_production else 'Lax',
            max_age=8 * 60 * 60,  # 8 horas
            path='/',
        )
        response.set_cookie(
            key='refresh_token',
            value=data['refresh'],
            httponly=True,
            secure=is_production,
            samesite='None' if is_production else 'Lax',
            max_age=24 * 60 * 60,  # 1 día
            path='/',
        )
        return response


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.COOKIES.get('refresh_token')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass

        is_production = not settings.DEBUG
        response = Response({"mensaje": "Sesión cerrada correctamente."})
        response.delete_cookie(
            'access_token',
            path='/',
            samesite='None' if is_production else 'Lax',
        )
        response.delete_cookie(
            'refresh_token',
            path='/',
            samesite='None' if is_production else 'Lax',
        )
        return response


class TokenRefreshCookieView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get('refresh_token')
        if not refresh_token:
            return Response(
                {"detail": "No hay refresh token."},
                status=status.HTTP_401_UNAUTHORIZED
            )
        try:
            token = RefreshToken(refresh_token)
            new_access = str(token.access_token)
        except Exception:
            return Response(
                {"detail": "Token inválido o expirado."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        is_production = not settings.DEBUG
        response = Response({"detail": "Token renovado."})
        response.set_cookie(
            key='access_token',
            value=new_access,
            httponly=True,
            secure=is_production,
            samesite='None' if is_production else 'Lax',
            max_age=8 * 60 * 60,
            path='/',
        )
        return response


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

class TecnicosDisponiblesView(generics.ListAPIView):
    serializer_class = UsuarioSerializer
    permission_classes = [permissions.IsAuthenticated, EsSupervisorOManager]

    def get_queryset(self):
        return Usuario.objects.filter(rol='tecnico', activo=True).select_related('area')