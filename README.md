# GRANOTEC S.A. — Sistema de Gestión de Despachos

Monorepo para la plataforma de gestión de despachos de Granotec: API en **NestJS**, interfaz de usuario en **React + Vite** y base de datos **SQL Server**, orquestados con Docker Compose.

## Estructura del proyecto

```bash
granotec/
├── backend/           # NestJS (TypeScript)
├── frontend/          # React + Vite (TypeScript)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerrequisitos

- Node.js 20+
- Docker y Docker Compose
- Git

## Inicio rápido (Docker)

1. Copiar las variables de entorno:

```bash
cp .env.example .env
```

2. Iniciar todos los servicios:

```bash
docker compose up --build
```

3. Acceso:

| Servicio    | URL                   |
|--------------|------------------------|
| Frontend     | http://localhost:5173 |
| Backend      | http://localhost:3000 |
| SQL Server   | localhost:1433        |

## Desarrollo local (sin Docker)

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Se ejecuta en http://localhost:3000.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Se ejecuta en http://localhost:5173. Configura `VITE_API_URL` en `.env` si la API no está en el puerto 3000.

## Variables de entorno

Consulta [`.env.example`](.env.example) para ver todas las variables. Cópialo a `.env` antes de ejecutar Docker Compose.

| Variable | Descripción |
|----------|-------------|
| `SA_PASSWORD` | Contraseña del usuario `sa` de SQL Server (utilizada por el servicio `db` en Docker) |
| `ACCEPT_EULA` | Debe ser `Y` para la imagen de SQL Server |
| `DATABASE_*` | Configuración de conexión para el backend NestJS |
| `JWT_SECRET` | Clave secreta para firmar JWTs (utilizada en fases posteriores) |
| `VITE_API_URL` | URL base del backend para la aplicación React |

## Stack Tecnológico

- **Backend:** NestJS, TypeScript
- **Frontend:** React, Vite, TypeScript
- **Base de datos:** SQL Server 2022
- **Infraestructura:** Docker Compose