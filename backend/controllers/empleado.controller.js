/**
 * Controlador HTTP del modulo de empleados.
 *
 * La logica es deliberadamente simple: este proyecto no tiene capa de
 * servicios, por lo que aqui se orquestan las operaciones CRUD y se transforman
 * en respuestas HTTP.
 */

const Empleado = require('../models/empleado');

const empleadoCtrl = {};

empleadoCtrl.getEmpleados = async (req, res) => {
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

    const empleado = new Empleado(req.body);
    await empleado.save();
    res.status(201).json(empleado);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

empleadoCtrl.getUnicoEmpleado = async (req, res) => {
  const empleadoUnico = await Empleado.findById(req.params.id);
  res.json(empleadoUnico);
};

empleadoCtrl.editarEmpleado = async (req, res) => {
  const { id } = req.params;
  const empleadoEditado = {
    name: req.body.name,
    position: req.body.position,
    office: req.body.office,
    salary: req.body.salary,
  };

  await Empleado.findByIdAndUpdate(id, { $set: empleadoEditado }, { new: true });
  res.json({ status: 'Empleado Actualizado' });
};

empleadoCtrl.eliminarEmpleado = async (req, res) => {
  await Empleado.findByIdAndDelete(req.params.id);
  res.json({ status: 'Empleado Eliminado' });
};

module.exports = empleadoCtrl;
