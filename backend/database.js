/**
 * Conexion a la base de datos MongoDB usando Mongoose.
 *
 * Este modulo se importa por efecto secundario desde `app.js`. Eso significa
 * que al cargarse intenta conectarse inmediatamente, sin necesidad de invocar
 * una funcion manualmente.
 *
 * Si existe la variable de entorno `MONGODB_URI`, se usa ese valor. En caso
 * contrario se conecta a una base local llamada `empleados`.
 */

const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/empleados';

// La conexion es asincronica, por eso se manejan los casos de exito y error.
mongoose.connect(URI)
  .then(() => console.log('DB is connected'))
  .catch((err) => console.error(err));

module.exports = mongoose;
