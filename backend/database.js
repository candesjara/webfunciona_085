/**
 * Archivo de conexion a la base de datos MongoDB usando Mongoose.
 *
 * Este modulo establece la conexion entre la aplicacion backend y la base
 * de datos. Si existe la variable de entorno MONGODB_URI, se usa ese valor;
 * en caso contrario se conecta a una base local llamada "empleados".
 */

const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/empleados';

mongoose.connect(URI)
  .then(() => console.log('DB is connected'))
  .catch((err) => console.error(err));

module.exports = mongoose;
