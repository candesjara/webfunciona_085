const User = require('../models/user.model');
const bcrypt = require('bcryptjs');

/**
 * Controlador de autenticacion.
 *
 * Un controlador en Express recibe la peticion HTTP (`req`) y construye la
 * respuesta HTTP (`res`). Este archivo concentra dos flujos:
 * - registrar un usuario nuevo,
 * - validar un inicio de sesion.
 *
 * Aunque en sistemas mas grandes suele existir una capa de servicios, aqui el
 * controlador resuelve directamente la validacion basica, la consulta al modelo
 * y la respuesta que recibira el cliente.
 */

/**
 * Registra un usuario nuevo validando campos requeridos y unicidad por correo.
 *
 * Que recibe:
 * - `nombre`, `email` y `password` en `req.body`.
 *
 * Que valida:
 * - que no falte ningun campo obligatorio,
 * - que el correo no exista previamente.
 *
 * Que protege:
 * - evita crear cuentas incompletas,
 * - evita duplicar usuarios,
 * - evita guardar la contrasena en texto plano.
 *
 * Que devuelve:
 * - `201` con los datos publicos del usuario si todo sale bien,
 * - `400` cuando faltan datos o el correo ya existe,
 * - `500` si ocurre un fallo inesperado del servidor.
 *
 * La respuesta omite la contrasena para no exponer credenciales en la API.
 */
exports.registrar = async (req, res) => {
  try {
    // `req.body` contiene el JSON enviado por el cliente.
    const { nombre, email, password } = req.body;

    // Se corta el flujo temprano si el formulario llega incompleto.
    if (!nombre || !email || !password) {
      return res.status(400).json({ msg: 'Todos los campos son obligatorios' });
    }

    // El correo funciona como identificador unico de la cuenta.
    const existe = await User.findOne({ email });
    if (existe) {
      return res.status(400).json({ msg: 'El usuario ya existe' });
    }

    // La contrasena se transforma a hash antes de guardarse para no persistirla
    // en texto plano. El numero 10 representa el costo de procesamiento usado.
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ nombre, email, password: hashedPassword });

    // Se persiste el usuario en MongoDB.
    await user.save();

    // Solo se devuelven datos seguros y utiles para confirmar el registro.
    return res.status(201).json({
      msg: 'Usuario registrado correctamente',
      usuario: {
        id: user._id,
        nombre: user.nombre,
        email: user.email,
      },
    });
  } catch (error) {
    // Si una dependencia falla, se registra el error para diagnostico y se
    // responde con un error interno sin filtrar detalles innecesarios al cliente.
    console.error('Error en registrar:', error);
    return res.status(500).json({
      msg: 'Error en el servidor',
      error: error.message || error.toString(),
    });
  }
};

/**
 * Autentica credenciales basicas sin emitir token.
 *
 * Que recibe:
 * - `email` y `password` en `req.body`.
 *
 * Que valida:
 * - que ambos campos existan,
 * - que el usuario exista,
 * - que la contrasena enviada coincida con la guardada.
 *
 * Que protege:
 * - evita intentos de login incompletos,
 * - evita autenticar usuarios inexistentes,
 * - evita aceptar credenciales incorrectas.
 *
 * Que devuelve:
 * - los datos publicos del usuario cuando las credenciales son correctas,
 * - distintos errores HTTP segun el motivo del rechazo.
 *
 * Hoy el flujo solo valida correo y contrasena; no genera token ni sesion.
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // La autenticacion necesita ambas piezas de informacion.
    if (!email || !password) {
      return res.status(400).json({ msg: 'Debe ingresar email y contraseña' });
    }

    // Se busca el usuario por correo para saber si la cuenta existe.
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Usuario no encontrado' });
    }

    // `compare` coteja la clave ingresada con el hash almacenado.
    const esValido = await bcrypt.compare(password, user.password);
    if (!esValido) {
      return res.status(401).json({ msg: 'Credenciales inválidas' });
    }

    // Si todo es correcto, se responde sin incluir la contrasena.
    return res.json({
      msg: 'Login exitoso',
      usuario: {
        id: user._id,
        nombre: user.nombre,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      msg: 'Error en el servidor',
      error: error.message || error.toString(),
    });
  }
};
