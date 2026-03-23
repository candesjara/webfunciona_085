/**
 * Punto de entrada del backend. La aplicacion Express vive en `app.js` para
 * poder reutilizarse en pruebas sin abrir sockets reales.
 */

const app = require('./app');

app.set('port', process.env.PORT || 3000);

app.listen(app.get('port'), () => {
  console.log('Servidor activo en el puerto', app.get('port'));
});
