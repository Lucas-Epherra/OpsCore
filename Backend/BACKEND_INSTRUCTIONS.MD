## Backend setup

```bash
Windows:

cd Backend

.venv\Scripts\activate

pip install -r requirements.txt

python manage.py migrate

python manage.py runserver
```

## Datos iniciales

Crear desde admin:
- Áreas: Producción, Mantenimiento, Calidad, Seguridad, Logística.
- Tipos de incidente: Falla mecánica, Falla eléctrica, Desvío de calidad, Accidente, Casi accidente, Problema operativo.