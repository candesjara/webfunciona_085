# Frontend

Aplicacion React para gestionar empleados consumiendo la API del backend del mismo repositorio. Este frontend vive en `frontend/` y mantiene la misma logica funcional del proyecto original.

## Estructura

```text
frontend/
|-- public/
|-- src/
|   |-- components/
|   |-- App.js
|   |-- App.css
|   `-- index.js
|-- .env.example
|-- package.json
`-- README.md
```

## Tecnologias

- React
- Create React App
- Bootstrap
- Fetch API

## Requisitos Previos

- Node.js 18 o superior
- npm 9 o superior
- Backend ejecutandose en `http://localhost:3000`

## Instalacion

```powershell
cd frontend
npm install
```

## Ejecucion

```powershell
npm start
```

## Pruebas

```powershell
$env:CI='true'
npm.cmd test -- --watch=false --coverage
```

La suite usa Jest y React Testing Library. El detalle funcional y la trazabilidad estan en `[TESTING.md](/d:/Proyectos/app_web_completa_085/TESTING.md)`.

## Puerto

- Por defecto: `3001`

## Variables De Entorno

Crea `frontend/.env` si necesitas cambiar la configuracion:

```env
PORT=3001
REACT_APP_API_URL=http://localhost:3000
```

Si no defines `.env`, el frontend usa esos mismos valores por defecto.

## Conexion Con El Backend

- Base URL por defecto: `http://localhost:3000`
- Recurso principal: `/api/empleados`

El frontend espera objetos de empleado con esta estructura:

```json
{
  "_id": "65f1c0...",
  "name": "Ana Perez",
  "position": "Analista",
  "office": "Medellin",
  "salary": 3500000
}
```

## Observaciones Para Windows

- El script `npm start` fija el puerto `3001` con sintaxis compatible con Windows.
- Si el backend cambia de puerto o URL, actualiza `REACT_APP_API_URL`.
- Ejecuta frontend y backend en terminales separadas.
- Si PowerShell bloquea `npm`, usa `npm.cmd`.
