/**
 * Configura la aplicacion Express reutilizable por el servidor real y por las
 * pruebas de integracion. Mantener esta configuracion separada evita levantar
 * un puerto real durante los tests.
 *
 * Este archivo centraliza la infraestructura minima del backend:
 * - crea la app de Express,
 * - inicializa la conexion a la base de datos,
 * - registra middlewares,
 * - monta las rutas principales.
 */

const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

require('./database');

const app = express();
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3001';

// Registra cada peticion en consola para facilitar el seguimiento en desarrollo.
app.use(morgan('dev'));

// Convierte automaticamente el JSON recibido en `req.body`.
app.use(express.json());

// Permite que un frontend en otro origen autorizado consuma la API.
app.use(cors({ origin: corsOrigin }));

// Todas las rutas de empleados cuelgan de este prefijo.
app.use('/api/empleados', require('./routes/empleado.routes'));

// Todas las rutas de autenticacion cuelgan de este prefijo.
app.use('/api/auth', require('./routes/auth.routes'));

module.exports = app;
