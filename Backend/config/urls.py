from django.contrib import admin
from django.urls import path, include
from django.views.decorators.csrf import csrf_exempt
from usuarios.views import LoginView, LogoutView, MeView, TokenRefreshCookieView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/login/', csrf_exempt(LoginView.as_view())),
    path('api/auth/logout/', csrf_exempt(LogoutView.as_view())),
    path('api/auth/token/refresh/', csrf_exempt(TokenRefreshCookieView.as_view())),
    path('api/auth/me/', MeView.as_view()),
    path('api/', include('usuarios.urls')),
    path('api/', include('reportes.urls')),
]
