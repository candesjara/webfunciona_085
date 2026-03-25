/**
 * Modelo de datos para empleados.
 *
 * Este archivo define la estructura que tendran los documentos de empleados
 * dentro de MongoDB usando Mongoose. En terminos de negocio, cada documento
 * representa un empleado visible en la interfaz de gestion.
 */

const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Esquema de empleado.
 *
 * Cada empleado tiene:
 * - `name`: nombre del empleado.
 * - `position`: cargo o rol.
 * - `office`: sede u oficina.
 * - `salary`: salario.
 *
 * Todos los campos son obligatorios (`required: true`), lo que ayuda a
 * mantener registros completos y coherentes para el frontend y la API.
 */
const EmpleadoSchema = new Schema({
    name: { type: String, required: true },
    position: { type: String, required: true },
    office: { type: String, required: true },
    salary: { type: Number, required: true },
});

/**
 * Se exporta el modelo para reutilizarlo en controladores, rutas y pruebas.
 */
module.exports = mongoose.model('Empleado', EmpleadoSchema);
