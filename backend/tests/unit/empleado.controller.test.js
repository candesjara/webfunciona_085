jest.mock('../../models/empleado', () => {
  const MockEmpleado = jest.fn();
  MockEmpleado.find = jest.fn();
  MockEmpleado.findById = jest.fn();
  MockEmpleado.findByIdAndUpdate = jest.fn();
  MockEmpleado.findByIdAndDelete = jest.fn();
  return MockEmpleado;
});

const Empleado = require('../../models/empleado');
const empleadoCtrl = require('../../controllers/empleado.controller');
const { createResponse } = require('../helpers/httpMocks');

describe('empleado.controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('getEmpleados responde con la lista obtenida del modelo', async () => {
    const empleados = [{ name: 'Ana' }, { name: 'Luis' }];
    Empleado.find.mockResolvedValue(empleados);

    const res = createResponse();

    await empleadoCtrl.getEmpleados({}, res);

    expect(Empleado.find).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith(empleados);
  });

  test('createEmpleados elimina un _id vacio antes de guardar', async () => {
    const req = {
      body: {
        _id: '',
        name: 'Ana',
        position: 'QA',
        office: 'Bogota',
        salary: 1000,
      },
    };
    const savedEmployee = { ...req.body, _id: 'generated-id' };
    const save = jest.fn().mockResolvedValue(savedEmployee);

    Empleado.mockImplementation(function MockEmpleado(data) {
      Object.assign(this, data);
      this.save = save;
    });

    const res = createResponse();

    await empleadoCtrl.createEmpleados(req, res);

    expect(Empleado).toHaveBeenCalledWith({
      name: 'Ana',
      position: 'QA',
      office: 'Bogota',
      salary: 1000,
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test('createEmpleados responde 500 si ocurre un error al guardar', async () => {
    const req = {
      body: { name: 'Ana', position: 'QA', office: 'Bogota', salary: 1000 },
    };
    const save = jest.fn().mockRejectedValue(new Error('save failed'));

    Empleado.mockImplementation(function MockEmpleado(data) {
      Object.assign(this, data);
      this.save = save;
    });

    const res = createResponse();

    await empleadoCtrl.createEmpleados(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'save failed' });
  });

  test('getUnicoEmpleado busca por id y responde el documento', async () => {
    const empleado = { _id: 'emp-1', name: 'Ana' };
    Empleado.findById.mockResolvedValue(empleado);

    const res = createResponse();
    await empleadoCtrl.getUnicoEmpleado({ params: { id: 'emp-1' } }, res);

    expect(Empleado.findById).toHaveBeenCalledWith('emp-1');
    expect(res.json).toHaveBeenCalledWith(empleado);
  });

  test('editarEmpleado actualiza campos esperados y confirma la operacion', async () => {
    Empleado.findByIdAndUpdate.mockResolvedValue({});

    const req = {
      params: { id: 'emp-1' },
      body: { name: 'Ana', position: 'QA', office: 'Bogota', salary: 1000 },
    };
    const res = createResponse();

    await empleadoCtrl.editarEmpleado(req, res);

    expect(Empleado.findByIdAndUpdate).toHaveBeenCalledWith(
      'emp-1',
      {
        $set: {
          name: 'Ana',
          position: 'QA',
          office: 'Bogota',
          salary: 1000,
        },
      },
      { new: true }
    );
    expect(res.json).toHaveBeenCalledWith({ status: 'Empleado Actualizado' });
  });

  test('eliminarEmpleado elimina por id y responde confirmacion', async () => {
    Empleado.findByIdAndDelete.mockResolvedValue({});

    const res = createResponse();
    await empleadoCtrl.eliminarEmpleado({ params: { id: 'emp-1' } }, res);

    expect(Empleado.findByIdAndDelete).toHaveBeenCalledWith('emp-1');
    expect(res.json).toHaveBeenCalledWith({ status: 'Empleado Eliminado' });
  });
});
