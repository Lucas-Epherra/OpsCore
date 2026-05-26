from rest_framework import serializers
from .models import Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'email', 'rol', 'area', 'activo', 'fecha_creacion']
        read_only_fields = ['fecha_creacion']


DOMINIOS_PERMITIDOS = ['opscore.com', 'nocountry.tech']  # ajustar segun se necesite

class UsuarioCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'email', 'password', 'rol', 'area', 'activo']

    def validate_email(self, value):
        dominio = value.split('@')[-1].lower()
        if dominio not in DOMINIOS_PERMITIDOS:
            raise serializers.ValidationError(
                f"El email debe pertenecer a un dominio corporativo válido: {', '.join(DOMINIOS_PERMITIDOS)}"
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = Usuario(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UsuarioPerfilSerializer(serializers.ModelSerializer):
    area_nombre = serializers.CharField(source='area.nombre', read_only=True)

    class Meta:
        model = Usuario
        fields = ['id', 'nombre', 'email', 'rol', 'area', 'area_nombre', 'activo']
        read_only_fields = ['email', 'rol']