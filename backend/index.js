/**
 * Punto de entrada del backend.
 *
 * `app.js` define la aplicacion reutilizable y este archivo se encarga de
 * abrir el puerto para aceptar peticiones reales.
 */

const app = require('./app');

// `PORT` puede llegar desde el entorno; si no, se usa 3000 por defecto.
app.set('port', process.env.PORT || 3000);

// Desde este punto el servidor queda escuchando conexiones HTTP.
app.listen(app.get('port'), () => {
  console.log('Servidor activo en el puerto', app.get('port'));
});
