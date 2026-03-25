/**
 * Controlador HTTP del modulo de empleados.
 *
 * Este archivo conecta las peticiones HTTP del cliente con el modelo
 * `Empleado`. Como el proyecto no tiene una capa de servicios separada,
 * aqui se resuelven directamente las operaciones CRUD:
 * - listar empleados,
 * - crear un empleado,
 * - consultar uno en particular,
 * - editarlo,
 * - eliminarlo.
 */

const Empleado = require('../models/empleado');

const empleadoCtrl = {};

empleadoCtrl.getEmpleados = async (req, res) => {
  // Devuelve la lista completa de empleados tal como la entrega el modelo.
  const empleados = await Empleado.find();
  res.json(empleados);
};

empleadoCtrl.createEmpleados = async (req, res) => {
  try {
    // El frontend puede enviar `_id` vacio al reutilizar el mismo formulario.
    // Antes de persistirlo se limpia para dejar que Mongo genere el identificador.
    if (req.body._id === '') {
      delete req.body._id;
    }

    // Se crea una instancia del modelo con los datos enviados por el cliente.
    const empleado = new Empleado(req.body);

    // `save()` ejecuta validaciones del esquema y luego intenta persistir.
    await empleado.save();
    res.status(201).json(empleado);
  } catch (err) {
    // Si falla la persistencia, se responde con error interno y el mensaje recibido.
    res.status(500).json({ error: err.message });
  }
};

empleadoCtrl.getUnicoEmpleado = async (req, res) => {
  // `req.params.id` proviene del segmento `/:id` de la ruta.
  const empleadoUnico = await Empleado.findById(req.params.id);
  res.json(empleadoUnico);
};

empleadoCtrl.editarEmpleado = async (req, res) => {
  // El id determina que registro se va a actualizar.
  const { id } = req.params;

  // Se construye explicitamente el objeto editable para dejar claro que campos
  // participan en la actualizacion.
  const empleadoEditado = {
    name: req.body.name,
    position: req.body.position,
    office: req.body.office,
    salary: req.body.salary,
  };

  // `$set` reemplaza solo los campos indicados.
  await Empleado.findByIdAndUpdate(id, { $set: empleadoEditado }, { new: true });
  res.json({ status: 'Empleado Actualizado' });
};

empleadoCtrl.eliminarEmpleado = async (req, res) => {
  // Elimina el empleado solicitado y devuelve una confirmacion simple.
  await Empleado.findByIdAndDelete(req.params.id);
  res.json({ status: 'Empleado Eliminado' });
};

module.exports = empleadoCtrl;
