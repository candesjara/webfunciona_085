/**
 * Configura la aplicacion Express reutilizable por el servidor real y por las
 * pruebas de integracion. Mantener esta configuracion separada evita levantar
 * un puerto real durante los tests.
 */

const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

require('./database');

const app = express();
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3001';

app.use(morgan('dev'));
app.use(express.json());
app.use(cors({ origin: corsOrigin }));

app.use('/api/empleados', require('./routes/empleado.routes'));
app.use('/api/auth', require('./routes/auth.routes'));

module.exports = app;
