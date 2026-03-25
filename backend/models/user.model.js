const mongoose = require('mongoose');

/**
 * Modelo de usuario.
 *
 * Un modelo de Mongoose define la forma de los documentos que se guardan en
 * MongoDB y las reglas minimas que deben cumplir antes de persistirse.
 *
 * Este modelo representa cuentas de acceso al sistema, no empleados del
 * negocio. Su objetivo principal es soportar el flujo de autenticacion.
 *
 * Campos:
 * - `nombre`: nombre visible del usuario.
 * - `email`: correo que identifica la cuenta y no debe repetirse.
 * - `password`: contrasena ya transformada a hash.
 */
const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

module.exports = mongoose.model('User', userSchema);
