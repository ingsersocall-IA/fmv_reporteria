# FMV Reporteria

Sistema de reporteria de ingresos y egresos para la Facultad de Medicina Veterinaria (FMV).

- **Frontend:** Angular 21+ (puerto `4200`)
- **Backend:** Express 5 + SQLite (puerto `3000`)
- **Proxy inverso en desarrollo:** `/api`, `/uploads`, `/reports` desde Angular hacia el backend

## Requisitos

- Node.js 20+ (recomendado LTS)
- npm 10+

## Instalacion

```bash
# 1. Instalar dependencias del frontend
npm install

# 2. Instalar dependencias del backend
cd backend
npm install
cd ..
```

## Archivos de datos semilla (planillas)

Los siguientes archivos Excel se encuentran en `data/planillas/` y deben ser cargados desde la aplicacion web en el orden indicado:

| Orden | Archivo | Contenido |
|-------|---------|-----------|
| 1 | `data/planillas/Unidades_FMV.xlsx` | Catalogo de unidades academicas |
| 2 | `data/planillas/2025_Clasificadores.xlsx` | Catalogo de clasificadores presupuestales |
| 3 | `data/planillas/01_Ingresos_Egresos-Formulario.xlsx` | Registro de ingresos y egresos |

Para cargar los datos:
1. Iniciar el backend y el frontend (ver seccion "Ejecucion en desarrollo")
2. Abrir `http://localhost:4200`
3. Ir a la seccion de **Carga de Archivos**
4. Subir los archivos en el orden indicado arriba

> **Nota:** La base de datos SQLite (`data/fmv_reporteria.db`) se crea automaticamente al iniciar el backend.
> Las carpetas `backend/uploads/` y `backend/reports/` almacenan archivos temporales y no se suben al repositorio.

## Ejecucion en desarrollo

### Opcion 1: Desarrollo con compilacion automatica (TS backend)

```bash
# Terminal 1: Iniciar backend con ts-node + nodemon
cd backend
npx nodemon --exec ts-node src/app.ts
```

### Opcion 2: Desarrollo con backend precompilado

```bash
# Terminal 1: Iniciar backend
node backend/dist/app.js

# Terminal 2: Iniciar frontend
npm start
```

3. Abrir:
   - Frontend: http://localhost:4200
   - API directa: http://localhost:3000/api
   - Estado de carga: http://localhost:4200/api/archivos/estado

## Proxy de desarrollo

El archivo `proxy.conf.json` redirige:
- `/api` → `http://localhost:3000`
- `/uploads` → `http://localhost:3000`
- `/reports` → `http://localhost:3000`

## Scripts principales

- `npm start` — Levanta Angular con proxy en puerto `4200`
- `npm run build` — Build de produccion del frontend
- `npm test` — Pruebas del frontend

## Endpoints de la API

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | `/health` | Estado del servidor |
| GET | `/api` | Informacion de la API |
| GET | `/api/archivos/estado` | Estado de carga de archivos |
| POST | `/api/archivos/upload` | Subir archivo Excel (multipart, campo `file`) |
| GET | `/api/unidades` | Listar unidades |
| GET | `/api/reportes/ingresos` | Reporte de ingresos |
| GET | `/api/reportes/egresos` | Reporte de egresos |

## Estructura del proyecto

```
fmv-reporteria/
├── src/                    # Frontend Angular
│   ├── app/
│   │   ├── core/           # Modelos, servicios y utilidades
│   │   └── features/       # Modulos: dashboard, data-loader, reportes
│   ├── assets/
│   └── environments/
├── backend/
│   ├── src/                # Codigo fuente TypeScript del backend
│   ├── dist/               # Backend compilado (JavaScript)
│   ├── uploads/            # Archivos subidos (temporal)
│   └── reports/            # Reportes generados (temporal)
├── data/
│   ├── planillas/          # Archivos Excel semilla para carga inicial
│   └── fmv_reporteria.db  # Base de datos SQLite (autogenerada)
├── proxy.conf.json         # Configuracion de proxy para desarrollo
├── angular.json            # Configuracion de Angular CLI
└── package.json            # Dependencias y scripts del frontend
```

## Variables de entorno (backend)

Crear archivo `.env` en `backend/` si se necesita personalizar:

```env
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:4200
DB_PATH=./data/fmv_reporteria.db
```
