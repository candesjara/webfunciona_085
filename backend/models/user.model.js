const mongoose = require('mongoose');

/**
 * Modelo minimo de usuario para autenticacion basica.
 * La unicidad del correo es una regla funcional relevante y por eso se
 * complementa con pruebas en el controlador, no solo con el esquema.
 */
const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

module.exports = mongoose.model('User', userSchema);
