const User = require('../models/user.model');
const bcrypt = require('bcryptjs');

/**
 * Registra un usuario nuevo validando campos requeridos y unicidad por correo.
 * La respuesta omite la contraseña para no exponer credenciales en la API.
 */
exports.registrar = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ msg: 'Todos los campos son obligatorios' });
    }

    const existe = await User.findOne({ email });
    if (existe) {
      return res.status(400).json({ msg: 'El usuario ya existe' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ nombre, email, password: hashedPassword });

    await user.save();

    return res.status(201).json({
      msg: 'Usuario registrado correctamente',
      usuario: {
        id: user._id,
        nombre: user.nombre,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Error en registrar:', error);
    return res.status(500).json({
      msg: 'Error en el servidor',
      error: error.message || error.toString(),
    });
  }
};

/**
 * Autentica credenciales basicas sin emitir token. Hoy el flujo solo valida el
 * correo y la contraseña almacenada; las pruebas cubren ambos rechazos y el
 * caso exitoso para evitar regresiones.
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: 'Debe ingresar email y contraseña' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Usuario no encontrado' });
    }

    const esValido = await bcrypt.compare(password, user.password);
    if (!esValido) {
      return res.status(401).json({ msg: 'Credenciales inválidas' });
    }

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
