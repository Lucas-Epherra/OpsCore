from django.contrib import admin
from .models import Reporte, Area, TipoIncidente

admin.site.register(Reporte)
admin.site.register(Area)
admin.site.register(TipoIncidente)