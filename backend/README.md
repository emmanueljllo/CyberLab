# CyberLab Backend

Backend inicial FastAPI para riesgos, tratamientos e integraciones OSINT controladas.

## Requisitos

- Python 3.10 o superior.
- Acceso local al proyecto.

## Instalación

Desde Windows PowerShell:

```powershell
cd C:\Users\emman\Proyecto\CyberLab\backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

En Linux/macOS:

```bash
cd /ruta/CyberLab/backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

Los archivos `.env` no se cargan automáticamente por este backend inicial. Configure las variables en el entorno del proceso o utilice un cargador compatible antes de iniciar. En PowerShell:

```powershell
$env:CYBERLAB_DATABASE_URL="sqlite:///./cyberlab.db"
$env:CYBERLAB_CORS_ORIGINS="http://localhost:5500,http://127.0.0.1:5500"
$env:CYBERLAB_OSINT_REQUIRE_AUTH="true"
$env:CYBERLAB_OSINT_AUTH_TOKEN="<token-largo-generado>"
$env:CYBERLAB_OSINT_TIMEOUT_SECONDS="30"
```

No coloque claves reales en `.env.example`, repositorios o JavaScript.

## Ejecución

Desde `backend/`:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Abra Swagger en `http://127.0.0.1:8000/docs` y ReDoc en `http://127.0.0.1:8000/redoc`.

SQLite se crea en `cyberlab.db` al iniciar. Para servir el frontend de forma compatible con CORS, por ejemplo desde la raíz del proyecto:

```powershell
cd C:\Users\emman\Proyecto\CyberLab
python -m http.server 5500
```

El frontend estará en `http://127.0.0.1:5500`.

## Endpoints

- `GET /api/health`
- `GET /api/risks`
- `POST /api/risks`
- `GET /api/risks/{id}`
- `PUT /api/risks/{id}`
- `DELETE /api/risks/{id}`
- `GET /api/treatments`
- `POST /api/treatments`
- `PUT /api/treatments/{id}`
- `DELETE /api/treatments/{id}`
- `GET /api/osint/tools`
- `POST /api/osint/holehe`

## Ejemplos

Salud:

```powershell
Invoke-RestMethod "http://127.0.0.1:8000/api/health"
```

Crear riesgo:

```powershell
$body = @{
  code="R-001"; name="Ejemplo"; description="Descripción";
  asset="Servidor"; threat="Acceso indebido"; vulnerability="Configuración";
  probability=3; impact=4; owner="Equipo"; treatment="Mitigar"; residual=6
} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/risks" -ContentType "application/json" -Body $body
```

Holehe:

```powershell
$headers = @{ "X-CyberLab-Token" = $env:CYBERLAB_OSINT_AUTH_TOKEN }
$body = @{ email = "usuario@ejemplo.com" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/osint/holehe" -Headers $headers -ContentType "application/json" -Body $body
```

## Seguridad y alcance OSINT

- Los modelos están validados por Pydantic y las consultas SQL usan SQLAlchemy.
- CORS está restringido a orígenes configurados.
- No se aceptan comandos arbitrarios ni `shell=True`.
- Holehe se ejecuta solo si está disponible en `PATH`, con el email como argumento fijo y timeout configurable.
- `CYBERLAB_OSINT_REQUIRE_AUTH=true` exige `X-CyberLab-Token` y un token configurado en el servidor.
- Este primer adaptador puede no coincidir con todas las versiones de Holehe; el endpoint devuelve estado/término real y no presenta datos simulados.
- Sherlock, theHarvester, VirusTotal y AbuseIPDB están pendientes de implementación/configuración.
- Añada autenticación principal, autorización por roles, rate limiting y auditoría antes de exposición pública.

## Comunicación con el frontend

El archivo [api.js](/C:/Users/emman/Proyecto/CyberLab/assets/js/api.js) proporciona `CyberLabAPI.health()` y operaciones básicas de riesgos mediante `fetch()`. La URL se configura en Configuración y se guarda en `localStorage`.

La persistencia local actual se mantiene. Migración progresiva recomendada:

1. Mantener el flujo local como fallback.
2. Comprobar `/api/health`.
3. Leer riesgos de `/api/risks` y mapear campos.
4. En modo API, sustituir crear/editar/eliminar de `localStorage` por `CyberLabAPI.risks.*`.
5. Resolver conflictos y IDs con una estrategia explícita.
6. Añadir autenticación y migración solo después de validar ambos modos.

No realice una migración destructiva automática; exporte y compare datos locales antes de retirar el fallback.
