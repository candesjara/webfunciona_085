# Testing Strategy

Este documento describe la estrategia de pruebas automatizadas del proyecto, el alcance funcional cubierto y la trazabilidad entre funcionalidades y casos implementados.

## Estrategia General

### Que se prueba

- Backend:
  - CRUD de empleados
  - Registro y login de usuarios
  - Respuestas HTTP esperadas
  - Validaciones de campos requeridos
  - Manejo de errores en persistencia y autenticacion
- Frontend:
  - Renderizado de la aplicacion principal
  - Carga inicial de empleados
  - Flujo de creacion y edicion desde el formulario
  - Flujo de eliminacion desde la tabla
  - Estados vacios y errores de red

### Tipos de pruebas implementados

- Unitarias:
  - Controladores del backend con dependencias mockeadas
- Integracion:
  - Endpoints backend probados por HTTP con `supertest`
  - Flujo principal del frontend en `App` con `fetch` mockeado
- Componentes:
  - `EmployeeForm`
  - `EmployeeList`

### Herramientas utilizadas

- Backend:
  - Jest
  - Supertest
- Frontend:
  - Jest
  - React Testing Library
  - `@testing-library/jest-dom`

### Como ejecutar las pruebas

Backend:

```powershell
cd backend
npm test
```

Frontend:

```powershell
cd frontend
$env:CI='true'
npm.cmd test -- --watch=false --coverage
```

Nota para Windows:
- Si PowerShell bloquea `npm`, usa `npm.cmd`.
- El modo `CI=true` evita el modo interactivo de `react-scripts test`.

### Como interpretar resultados

- Un estado `PASS` indica que el comportamiento esperado fue validado.
- El reporte de coverage muestra cobertura por archivo y ayuda a detectar zonas sin verificacion automatizada.
- Una prueba fallida debe leerse como señal de regresion funcional o de una expectativa desactualizada tras un cambio.

## Cobertura Funcional

### Backend cubierto

- `controllers/empleado.controller.js`
  - lectura total
  - creacion
  - actualizacion
  - eliminacion
  - error al guardar
- `controllers/auth.controller.js`
  - validacion de campos
  - rechazo de usuario duplicado
  - hash de contraseña en registro
  - login exitoso
  - rechazo por usuario inexistente
  - rechazo por contraseña invalida
  - error interno
- `routes/empleado.routes.js`
  - contrato HTTP de CRUD de empleados
- `routes/auth.routes.js`
  - contrato HTTP de registro y login
- `app.js`
  - montaje de middlewares y rutas a traves de pruebas de integracion

### Frontend cubierto

- `src/App.js`
  - carga inicial
  - paso de estado a formulario y tabla
  - seleccion para edicion
  - refresco tras guardado
  - registro de error de carga
- `src/components/EmployeeForm.js`
  - modo crear
  - modo editar
  - limpieza del formulario
  - POST y PUT correctos
- `src/components/EmployeeList.js`
  - estado vacio
  - boton editar
  - cancelacion de delete
  - delete confirmado

### Cobertura parcial o pendiente

- Backend:
  - No se prueban integraciones reales contra MongoDB; se usan mocks para mantener estabilidad y velocidad.
  - Los controladores `getUnicoEmpleado`, `editarEmpleado` y `eliminarEmpleado` no manejan explicitamente errores; las pruebas reflejan el comportamiento actual.
- Frontend:
  - No se prueba el arranque de `index.js` porque su valor funcional es muy bajo.
  - No hay validaciones de formulario mas alla de `required`; por tanto no existen reglas complejas que ameriten mas casos.

## Casos De Prueba

| ID | Funcionalidad | Objetivo | Escenario | Resultado esperado | Archivo | Tipo |
|---|---|---|---|---|---|---|
| BE-EMP-01 | Listado de empleados | Verificar lectura del repositorio/modelo | `Empleado.find` devuelve registros | Se responde con la lista JSON | `backend/tests/unit/empleado.controller.test.js` | Unitaria |
| BE-EMP-02 | Creacion de empleado | Validar persistencia desde controlador | `_id` vacio en request | Se elimina `_id` y se responde `201` | `backend/tests/unit/empleado.controller.test.js` | Unitaria |
| BE-EMP-03 | Creacion de empleado | Validar manejo de error | `save()` falla | Se responde `500` con error | `backend/tests/unit/empleado.controller.test.js` | Unitaria |
| BE-EMP-04 | Actualizacion de empleado | Verificar payload de actualizacion | Request `PUT` con campos nuevos | `findByIdAndUpdate` recibe `$set` correcto | `backend/tests/unit/empleado.controller.test.js` | Unitaria |
| BE-EMP-05 | Eliminacion de empleado | Verificar eliminacion | Request `DELETE` | Se invoca borrado por id y se confirma | `backend/tests/unit/empleado.controller.test.js` | Unitaria |
| BE-AUTH-01 | Registro | Validar obligatorios | Faltan `nombre`, `email` o `password` | Respuesta `400` | `backend/tests/unit/auth.controller.test.js` | Unitaria |
| BE-AUTH-02 | Registro | Evitar duplicados | Usuario ya existe | Respuesta `400` | `backend/tests/unit/auth.controller.test.js` | Unitaria |
| BE-AUTH-03 | Registro | Garantizar hash de contraseña | Usuario nuevo valido | `bcrypt.hash` se usa y la respuesta omite password | `backend/tests/unit/auth.controller.test.js` | Unitaria |
| BE-AUTH-04 | Login | Rechazar usuario inexistente | `findOne` retorna `null` | Respuesta `400` | `backend/tests/unit/auth.controller.test.js` | Unitaria |
| BE-AUTH-05 | Login | Rechazar password invalida | `bcrypt.compare` retorna falso | Respuesta `401` | `backend/tests/unit/auth.controller.test.js` | Unitaria |
| BE-AUTH-06 | Login | Validar acceso correcto | Credenciales validas | Respuesta con datos del usuario | `backend/tests/unit/auth.controller.test.js` | Unitaria |
| BE-API-01 | API empleados | Validar contrato GET | `GET /api/empleados` | `200` y lista JSON | `backend/tests/integration/empleados.api.test.js` | Integracion |
| BE-API-02 | API empleados | Validar contrato POST | `POST /api/empleados` valido | `201` y empleado creado | `backend/tests/integration/empleados.api.test.js` | Integracion |
| BE-API-03 | API empleados | Validar error del POST | Persistencia falla | `500` y mensaje de error | `backend/tests/integration/empleados.api.test.js` | Integracion |
| BE-API-04 | API auth | Validar contrato de registro | `POST /api/auth/register` | `400` o `201` segun escenario | `backend/tests/integration/auth.api.test.js` | Integracion |
| BE-API-05 | API auth | Validar contrato de login | `POST /api/auth/login` | `401` o `200` segun credenciales | `backend/tests/integration/auth.api.test.js` | Integracion |
| FE-APP-01 | Carga inicial | Verificar fetch inicial | Montaje de `App` | Se renderiza la lista obtenida | `frontend/src/App.test.js` | Integracion |
| FE-APP-02 | Edicion | Verificar seleccion desde tabla | Click en `Editar` | Formulario se precarga | `frontend/src/App.test.js` | Integracion |
| FE-APP-03 | Creacion | Verificar refresco tras guardar | POST exitoso | Se vuelve a consultar la lista y se muestra alerta | `frontend/src/App.test.js` | Integracion |
| FE-APP-04 | Error de carga | Verificar observabilidad basica | `fetch` inicial falla | Se registra error en consola | `frontend/src/App.test.js` | Integracion |
| FE-FORM-01 | Formulario crear | Verificar POST | Usuario completa campos nuevos | Se llama `fetch` con `POST` | `frontend/src/components/EmployeeForm.test.js` | Componente |
| FE-FORM-02 | Formulario editar | Verificar PUT y precarga | `employeeToEdit` existe | Inputs precargados y `PUT` correcto | `frontend/src/components/EmployeeForm.test.js` | Componente |
| FE-FORM-03 | Formulario | Verificar limpieza | Se sale de modo edicion | Inputs vuelven a vacio | `frontend/src/components/EmployeeForm.test.js` | Componente |
| FE-LIST-01 | Tabla empleados | Verificar estado vacio | Lista vacia | Se muestra mensaje vacio | `frontend/src/components/EmployeeList.test.js` | Componente |
| FE-LIST-02 | Tabla empleados | Verificar delegacion de edicion | Click en `Editar` | Se llama `onEdit` con el empleado | `frontend/src/components/EmployeeList.test.js` | Componente |
| FE-LIST-03 | Tabla empleados | Evitar borrado accidental | Usuario cancela confirmacion | No se llama `fetch` | `frontend/src/components/EmployeeList.test.js` | Componente |
| FE-LIST-04 | Tabla empleados | Confirmar borrado | Usuario confirma eliminacion | `DELETE`, alerta y `onDeleted` | `frontend/src/components/EmployeeList.test.js` | Componente |

## Trazabilidad

| Funcionalidad | Pruebas asociadas |
|---|---|
| CRUD de empleados en backend | BE-EMP-01 a BE-EMP-05, BE-API-01 a BE-API-03 |
| Registro de usuarios | BE-AUTH-01 a BE-AUTH-03, BE-API-04 |
| Login de usuarios | BE-AUTH-04 a BE-AUTH-06, BE-API-05 |
| Carga inicial de empleados en frontend | FE-APP-01 |
| Edicion desde interfaz | FE-APP-02, FE-FORM-02, FE-LIST-02 |
| Creacion desde interfaz | FE-APP-03, FE-FORM-01 |
| Eliminacion desde interfaz | FE-LIST-03, FE-LIST-04 |
| Observabilidad ante errores de red | FE-APP-04 |

## Resultados De La Ultima Validacion

- Backend:
  - 24 pruebas aprobadas
  - cobertura global aproximada: 97.56%
- Frontend:
  - 11 pruebas aprobadas
  - cobertura global aproximada: 94.02%

Estos valores corresponden a la ultima ejecucion realizada en este entorno y deben tomarse como referencia operativa, no como contrato fijo.
