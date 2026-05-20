from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        try:
            data = super().validate(attrs)
        except Exception:
            raise serializers.ValidationError({
                "error": "credenciales_invalidas",
                "mensaje": "El email o la contraseña son incorrectos."
            })

        user = self.user
        if not user.activo:
            raise serializers.ValidationError({
                "error": "usuario_inactivo",
                "mensaje": "Tu cuenta está desactivada. Contactá a tu supervisor."
            })

        # Agregamos info del usuario en la respuesta del login
        data['usuario'] = {
            'id': user.id,
            'nombre': user.nombre,
            'email': user.email,
            'rol': user.rol,
            'area_id': user.area_id,
            'area_nombre': user.area.nombre if user.area else None,
        }
        return data