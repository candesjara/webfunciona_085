# Backend

API REST para gestion de empleados y autenticacion basica. Este backend forma parte del repositorio unificado y vive directamente en la carpeta `backend/`.

## Estructura

```text
backend/
|-- controllers/
|-- models/
|-- routes/
|-- .env.example
|-- database.js
|-- index.js
|-- package.json
`-- README.md
```

## Tecnologias

- Node.js
- Express
- MongoDB
- Mongoose
- Morgan
- CORS
- Nodemon
- bcryptjs

## Requisitos Previos

- Node.js 18 o superior
- npm 9 o superior
- MongoDB en ejecucion

## Instalacion

```powershell
cd backend
npm install
```

## Ejecucion

Desarrollo:

```powershell
npm run dev
```

Produccion local:

```powershell
npm start
```

## Pruebas

```powershell
npm test
```

La suite usa Jest para pruebas unitarias y Supertest para pruebas de integracion HTTP. La documentacion formal esta en `[TESTING.md](/d:/Proyectos/app_web_completa_085/TESTING.md)`.

## Puerto

- Por defecto: `3000`

## Variables De Entorno

Crea `backend/.env` si necesitas personalizar valores. Si no existe, se usan los valores por defecto.

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/empleados
CORS_ORIGIN=http://localhost:3001
```

## Endpoints Principales

- `GET /api/empleados`
- `POST /api/empleados`
- `GET /api/empleados/:id`
- `PUT /api/empleados/:id`
- `DELETE /api/empleados/:id`
- `POST /api/auth/register`
- `POST /api/auth/login`

## Observaciones Para Windows

- Ejecuta este servicio desde `backend/`.
- Si el frontend usa otro puerto, ajusta `CORS_ORIGIN`.
- Si MongoDB no esta en local, ajusta `MONGODB_URI`.
- Si PowerShell bloquea `npm`, usa `npm.cmd`.
