from rest_framework.permissions import BasePermission


class EsManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.rol == 'manager'


class EsSupervisor(BasePermission):
    def has_permission(self, request, view):
        return request.user.rol == 'supervisor'


class EsTecnico(BasePermission):
    def has_permission(self, request, view):
        return request.user.rol == 'tecnico'


class EsOperador(BasePermission):
    def has_permission(self, request, view):
        return request.user.rol == 'operador'


class EsSupervisorOManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.rol in ['supervisor', 'manager']