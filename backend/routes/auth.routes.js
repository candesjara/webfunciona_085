const express = require('express');
const router = express.Router();
const { registrar, login } = require('../controllers/auth.controller');

/**
 * Rutas del modulo de autenticacion.
 *
 * Una ruta define el contrato HTTP publico:
 * - que metodo se acepta,
 * - en que endpoint,
 * - y que controlador se encarga de resolver la peticion.
 *
 * Aqui no hay logica de negocio; solo se conecta la URL correcta con la funcion
 * correcta del controlador.
 */

// POST /api/auth/register
// Crea una nueva cuenta de usuario a partir de nombre, email y contrasena.
router.post('/register', registrar);

// POST /api/auth/login
// Valida credenciales y devuelve los datos publicos del usuario autenticado.
router.post('/login', login);

module.exports = router;
