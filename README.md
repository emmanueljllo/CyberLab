# CyberLab
Plataforma de aprendizaje de ciberseguridad, análisis de riesgos y herramientas OSINT.

## Ejecución

Abra `index.html` directamente o sirva la carpeta con cualquier servidor estático:

```text
python -m http.server 8000
```

Después visite `http://localhost:8000`.

## Alcance actual

- Frontend responsive con navegación por secciones.
- Dashboard con datos locales y/o demostrativos.
- Validaciones locales para correos, usuarios, dominios e IP.
- Gestión de riesgos y matriz 5 × 5.
- Plan de tratamiento, laboratorio, documentación e historial.
- Persistencia local mediante `localStorage`.
- Integraciones externas pendientes; no se simulan consultas reales.

La carpeta `backend/` está preparada para una futura implementación FastAPI.

## Fase 2 - Backend

El backend inicial se encuentra en `backend/`. Consulte `backend/README.md` para instalación, ejecución, endpoints y migración progresiva desde `localStorage`.

## Cambios realizados — Día 1

### Frontend inicial

- Creación de la estructura base de CyberLab para GitHub Pages.
- Diseño responsive oscuro con navegación lateral y panel principal.
- Implementación del dashboard y sus métricas locales.
- Desarrollo de las secciones de herramientas OSINT, análisis de correos, usuarios, dominios, IP y amenazas.
- Implementación de gestión de riesgos con creación, edición y eliminación.
- Incorporación de la matriz de riesgos 5 × 5 y cálculo P×I.
- Desarrollo del plan de tratamiento, laboratorio práctico, documentación e historial.
- Persistencia inicial de datos mediante `localStorage`.
- Validaciones locales y estados claros para integraciones externas pendientes.
- Preparación de enlaces y redirecciones de las páginas dentro de `pages/`.
- Auditoría y correcciones de navegación, estadísticas, gráficos, tratamientos, responsive y persistencia.

### Preparación del backend — Fase 2

- Creación de la estructura inicial de FastAPI para riesgos, tratamientos e investigaciones.
- Incorporación de SQLite y SQLAlchemy.
- Añadición de modelos, esquemas, servicios y routers de la API.
- Preparación de endpoints de salud, riesgos, tratamientos y OSINT.
- Integración controlada y preparada de Holehe desde el servidor, con validación, timeout y autorización.
- Configuración de CORS mediante variables de entorno.
- Creación de `.env.example`, documentación de instalación y ejecución.
- Preparación de una capa frontend mediante `fetch()` sin eliminar la persistencia local actual.
