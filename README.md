# GRANOTEC S.A. — Sistema de Gestión de Despachos

Monorepo para la gestión de despachos de granos: saldos de inventario, solicitudes de retiro, órdenes de despacho, integración con báscula y paneles por rol para clientes, coordinadores, pesadores y supervisores.

## Descripción general

GRANOTEC es un sistema de gestión de despachos para logística agroindustrial. Los **clientes** solicitan retiros de producto contra el inventario disponible; los **coordinadores** aprueban solicitudes y asignan órdenes de despacho a instalaciones; los **pesadores** autorizan salidas de camiones a partir de eventos de báscula; los **supervisores** monitorean saldos y volumen despachado de todos los clientes. La API aplica reglas de negocio (reserva de saldo, eventos de báscula idempotentes, límites de peso autorizado) y registra auditoría de acciones clave.

## Decisiones de arquitectura

| Capa | Elección | Motivo |
|------|----------|--------|
| **API** | NestJS + TypeScript | Estructura modular, guards/DI, Swagger, adecuado para REST + JWT |
| **ORM** | TypeORM | Mapeo de entidades alineado con el esquema SQL Server; migraciones vía `schema.sql` |
| **Base de datos** | SQL Server 2022 | Requerido por la prueba; confiable para inventario transaccional y reportes |
| **Frontend** | React + Vite + MUI | Desarrollo ágil, componentes para tablas/formularios/dashboards |
| **Gráficos** | Recharts | Gráficos React livianos para volumen despachado (supervisor) |
| **Autenticación** | JWT (Passport) | API stateless con guards por rol |
| **Infraestructura** | Docker Compose | Stack local en un comando: BD + API + UI en red compartida |

Docker ejecuta SQL Server, la API NestJS (recarga en caliente en desarrollo) y el servidor de desarrollo Vite. El esquema y datos semilla se aplican con scripts SQL o `npm run seed` en el backend.

## Estructura del proyecto

```
granotec/
├── backend/                 # API NestJS
│   └── src/
│       ├── auth/            # Login JWT
│       ├── inventory/       # Cálculo de saldos
│       ├── withdrawal/      # Solicitudes de retiro
│       ├── scale/           # Integración báscula (idempotente)
│       ├── dispatch/        # Cola de camiones (pesador)
│       ├── dashboard/       # Métricas supervisor
│       └── database/        # schema.sql, seed.sql, seeder
├── frontend/                # React + Vite + MUI
├── postman/                 # Colección API para pruebas manuales
├── docker-compose.yml
├── .env.example
└── README.md
```

## Requisitos previos

- **Node.js** 20+
- **Docker** y **Docker Compose**
- **Git**
- (Opcional) **sqlcmd** o Azure Data Studio — para ejecutar `schema.sql` / `seed.sql` manualmente

## Inicio rápido (Docker)

1. Clonar el repositorio e ingresar a la raíz del proyecto:

   ```bash
   git clone <url-del-repositorio>
   cd granotec
   ```

2. Copiar variables de entorno:

   ```bash
   cp .env.example .env
   ```

3. Levantar todos los servicios:

   ```bash
   docker compose up --build
   ```

4. Inicializar la base de datos (solo la primera vez). Con los contenedores en ejecución:

   ```bash
   docker cp backend/src/database/schema.sql granotec-db:/schema.sql
   docker compose exec db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Granotec_Str0ng!" -C -i /schema.sql

   docker cp backend/src/database/seed.sql granotec-db:/seed.sql
   docker compose exec db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "Granotec_Str0ng!" -C -i /seed.sql
   ```

   O desde el host si tiene `sqlcmd` instalado:

   ```bash
   sqlcmd -S localhost,1433 -U sa -P "Granotec_Str0ng!" -C -i backend/src/database/schema.sql
   sqlcmd -S localhost,1433 -U sa -P "Granotec_Str0ng!" -C -i backend/src/database/seed.sql
   ```

   Alternativa (seeder NestJS; la BD debe ser accesible):

   ```bash
   cd backend
   npm run seed
   ```

5. Abrir las aplicaciones:

   | Servicio | URL |
   |----------|-----|
   | **Frontend** | http://localhost:5173 |
   | **API Backend** | http://localhost:3000 |
   | **Swagger UI** | http://localhost:3000/api |
   | **SQL Server** | `localhost:1433` |

## Ejecución sin Docker

### Base de datos

Ejecutar SQL Server localmente o usar solo el servicio `db` de Docker:

```bash
docker compose up db
```

Aplicar esquema y semilla como se indica arriba. Configurar `DATABASE_HOST=localhost` en `.env` cuando la API corre en el host.

### Backend

```bash
cd backend
cp ../.env.example .env   # o copiar desde granotec/.env
npm install
npm run start:dev
```

API: http://localhost:3000

### Frontend

```bash
cd frontend
npm install
# Crear frontend/.env con VITE_API_URL=http://localhost:3000
npm run dev
```

UI: http://localhost:5173

### Pruebas

```bash
cd backend
npm test
```

## Variables de entorno

Copiar [`.env.example`](.env.example) a `.env` en la **raíz del monorepo** (usado por Docker Compose).

| Variable | Obligatoria | Descripción |
|----------|-------------|-------------|
| `SA_PASSWORD` | Sí | Contraseña del usuario `sa` de SQL Server (servicio `db` en Docker). Debe cumplir reglas de complejidad. |
| `ACCEPT_EULA` | Sí | Debe ser `Y` para la imagen oficial de SQL Server. |
| `DATABASE_HOST` | Sí | Host de BD (`db` en Docker, `localhost` en el host). |
| `DATABASE_PORT` | Sí | Por defecto `1433`. |
| `DATABASE_USER` | Sí | Por defecto `sa`. |
| `DATABASE_PASSWORD` | Sí | Debe coincidir con `SA_PASSWORD` en desarrollo local. |
| `DATABASE_NAME` | Sí | Por defecto `granotec`. |
| `DATABASE_ENCRYPT` | No | `false` para Docker local. |
| `DATABASE_TRUST_SERVER_CERTIFICATE` | No | `true` para desarrollo local. |
| `NODE_ENV` | No | `development` o `production`. |
| `PORT` | No | Puerto de la API (por defecto `3000`). |
| `JWT_SECRET` | Sí | Secreto para firmar JWT. Cambiar en producción. |
| `JWT_EXPIRES_IN` | No | Duración del token (por defecto `8h`). |
| `SCALE_API_KEY` | No | Si está definida, `POST /scale/weight` exige el header `x-api-key`. |
| `VITE_API_URL` | Sí (frontend) | URL del backend para la app React (ej. `http://localhost:3000`). |

## Credenciales de prueba (seed)

Todos los usuarios semilla comparten la contraseña: **`Password123!`**

| Rol | Email | Ruta por defecto tras el login |
|-----|-------|--------------------------------|
| CLIENT (Cliente) | `client@granotec.local` | `/client/balances` |
| COORDINATOR (Coordinador) | `coordinator@granotec.local` | `/coordinator/requests` |
| WEIGHER (Pesador) | `weigher@granotec.local` | `/weigher/trucks` |
| SUPERVISOR (Supervisor) | `supervisor@granotec.local` | `/supervisor/dashboard` |

El usuario CLIENT está asociado a tres empresas (Agro Norte, Cereales del Sur, Molinos del Valle). Si inicia sesión sin `clientId`, se usa la primera empresa vinculada; puede enviar `clientId` en el cuerpo del login para elegir otra.

**Datos semilla:** 4 productos, 6 instalaciones (silos S-01–S-03, bodegas W-01–W-03), inventario inicial ≥ 5.000 TM en dos productos por cliente.

## Documentación de la API

Documentación OpenAPI interactiva (Swagger UI):

**http://localhost:3000/api**

1. Ejecutar `POST /auth/login` con un usuario semilla.
2. Clic en **Authorize** e ingresar: `Bearer <accessToken>`
3. Probar los endpoints protegidos desde la interfaz.

La **colección Postman** está en [`postman/granotec.postman_collection.json`](postman/granotec.postman_collection.json). Impórtela y configure las variables `base_url` (por defecto `http://localhost:3000`) y `token` (se completa automáticamente con las peticiones de login).

## Supuestos de negocio

Decisiones tomadas cuando los requisitos no eran explícitos:

1. **Reserva de saldo** — Solo las solicitudes en estado `PENDING` y `APPROVED` reducen el saldo *disponible* para nuevas solicitudes. Las rechazadas/canceladas liberan la reserva.
2. **Descuento de inventario** — El stock se descuenta con un **`inventory_entry` negativo** solo cuando el pesador **autoriza** la salida del camión, no al aprobar el coordinador.
3. **CLIENT con varias empresas** — Un usuario CLIENT puede tener varias filas en `clients`; el JWT incluye `clientId`; el `clientId` opcional en el login selecciona la empresa activa.
4. **Cierre de orden de despacho** — Cuando el total autorizado de salidas alcanza `authorized_qty_mt`, la orden de despacho y la solicitud pasan a `COMPLETED`.
5. **Idempotencia de báscula** — Un `scale_event_external_id` duplicado devuelve HTTP 200 con el registro existente (sin segundo insert).
6. **Aprobación del coordinador** — Crea una orden de despacho `ACTIVE`; la solicitud queda en `APPROVED`.
7. **Fórmula de saldo disponible** — `sum(inventory_entries) − sum(salidas autorizadas) − sum(cantidades de solicitudes pending/approved)`.

## Fuera de alcance

| Funcionalidad | Motivo |
|---------------|--------|
| Endurecimiento productivo (HTTPS, gestión de secretos, rate limiting) | Enfoque de la prueba técnica en lógica de dominio |
| Notificaciones por email / WebSockets en tiempo real | No requerido en la especificación |
| UI de administración multi-tenant de usuarios | Solo usuarios semilla |
| Migraciones automáticas de BD en CI | Esquema vía `schema.sql` + seeder opcional |
| Apps móviles nativas | Solo interfaz web responsive |
| Integración de pagos / facturación | Fuera del dominio |

## Reglas de negocio clave (verificación)

- [x] Retiro bloqueado si `requested_qty > saldo disponible` (menos pending/approved)
- [x] Autorización de camión bloqueada si `net_weight_mt > saldo autorizado restante` en la orden
- [x] Descuento de saldo solo al autorizar el camión
- [x] Solicitudes rechazadas/canceladas liberan saldo reservado
- [x] Endpoint de báscula idempotente por `scale_event_external_id`
- [x] Orden completada automáticamente cuando el total despachado iguala la cantidad autorizada
- [x] Aprobaciones, rechazos y autorizaciones registrados en `audit_logs`

Pruebas unitarias de reglas críticas: `npm test` en `backend/`.

## Edicion de prueba

Test

## Licencia

Privado / evaluación técnica — no desplegar en producción sin revisión.
