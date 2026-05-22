from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from usuarios.views import LoginView, LogoutView, MeView, TokenRefreshCookieView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/login/', LoginView.as_view()),
    path('api/auth/logout/', LogoutView.as_view()),
    path('api/auth/token/refresh/', TokenRefreshCookieView.as_view()),
    path('api/auth/me/', MeView.as_view()),
    path('api/', include('usuarios.urls')),
    path('api/', include('reportes.urls')),
]
