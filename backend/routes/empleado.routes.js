/**
 * Rutas REST del recurso empleado.
 *
 * Este archivo declara el mapa publico de endpoints para el modulo de empleados.
 * Se mantiene delgado para que el flujo HTTP sea facil de rastrear desde las
 * pruebas y desde el frontend.
 */

const express = require('express');
const router = express.Router();
const empleadoCtrl = require('../controllers/empleado.controller');

// GET /api/empleados
// Devuelve la lista actual de empleados.
router.get('/', empleadoCtrl.getEmpleados);

// POST /api/empleados
// Crea un empleado con los datos enviados en el cuerpo de la peticion.
router.post('/', empleadoCtrl.createEmpleados);

// GET /api/empleados/:id
// Recupera un empleado puntual usando el identificador recibido en la URL.
router.get('/:id', empleadoCtrl.getUnicoEmpleado);

// PUT /api/empleados/:id
// Actualiza los campos editables del empleado indicado.
router.put('/:id', empleadoCtrl.editarEmpleado);

// DELETE /api/empleados/:id
// Elimina el empleado seleccionado y devuelve una confirmacion.
router.delete('/:id', empleadoCtrl.eliminarEmpleado);

module.exports = router;
