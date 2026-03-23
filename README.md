# WEB Funcional CRUD Gestion de Empleados 3236085

Repositorio unificado con una aplicacion frontend en React y una API backend en Node.js/Express conectada a MongoDB. La estructura se simplifico para trabajar desde una sola raiz y mantener el proyecto claro en Windows.

## Estructura

```text
app_web_completa_085/
|-- backend/
|   |-- controllers/
|   |-- models/
|   |-- routes/
|   |-- .env.example
|   |-- database.js
|   |-- index.js
|   |-- package.json
|   `-- README.md
|-- frontend/
|   |-- public/
|   |-- src/
|   |-- .env.example
|   |-- package.json
|   `-- README.md
|-- .gitignore
`-- README.md
```

## Tecnologias

- Backend: Node.js, Express, Mongoose, MongoDB, CORS, Morgan, Nodemon
- Frontend: React, Create React App, Bootstrap

## Requisitos Previos

- Node.js 18 o superior
- npm 9 o superior
- MongoDB local disponible en `mongodb://localhost:27017`
- Windows PowerShell o consola compatible con npm

## Instalacion

1. Instala dependencias del backend:

```powershell
cd backend
npm install
```

2. Instala dependencias del frontend:

```powershell
cd ..\frontend
npm install
```

## Ejecucion

1. Inicia el backend:

```powershell
cd backend
npm run dev
```

2. En otra terminal, inicia el frontend:

```powershell
cd frontend
npm start
```

## Pruebas Automatizadas

- Backend:

```powershell
cd backend
npm test
```

- Frontend:

```powershell
cd frontend
$env:CI='true'
npm.cmd test -- --watch=false --coverage
```

La estrategia, la trazabilidad y el detalle de casos estan documentados en `[TESTING.md](/d:/Proyectos/app_web_completa_085/TESTING.md)`.

## Puertos

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:3001`

## Variables De Entorno

- Backend: revisa `backend/.env.example`
- Frontend: revisa `frontend/.env.example`

Si no defines archivos `.env`, el proyecto usa estos valores por defecto:

- Backend `PORT=3000`
- Backend `MONGODB_URI=mongodb://localhost:27017/empleados`
- Backend `CORS_ORIGIN=http://localhost:3001`
- Frontend `PORT=3001`
- Frontend `REACT_APP_API_URL=http://localhost:3000`

## Desarrollo En Windows

- Usa terminales separadas para backend y frontend.
- El script `npm start` del frontend ya fija el puerto `3001` usando sintaxis compatible con Windows.
- Si cambias puertos, actualiza `CORS_ORIGIN` en backend y `REACT_APP_API_URL` en frontend.

## Notas

- No se agregaron herramientas de monorepo ni cambios de stack.
- La reorganizacion fue estructural y documental; la logica de negocio se mantuvo.
- El proyecto ahora cuenta con pruebas automatizadas de backend y frontend.
