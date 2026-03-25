// El modelo se simula para aislar el controlador y evitar acceso real a MongoDB.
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
    // Limpia el historial de mocks para que cada prueba mida solo su propio caso.
    jest.clearAllMocks();
  });

  test('getEmpleados responde con la lista obtenida del modelo', async () => {
    // El modelo devuelve una lista simulada como si viniera de la base de datos.
    const empleados = [{ name: 'Ana' }, { name: 'Luis' }];
    Empleado.find.mockResolvedValue(empleados);

    const res = createResponse();

    await empleadoCtrl.getEmpleados({}, res);

    // El riesgo que cubre este test es que el controlador deje de responder la lista completa.
    expect(Empleado.find).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith(empleados);
  });

  test('createEmpleados elimina un _id vacio antes de guardar', async () => {
    // Este escenario reproduce un detalle del frontend: al crear, puede llegar `_id` vacio.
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

    // Se comprueba que el constructor del modelo no reciba `_id` vacio, dejando
    // a MongoDB la responsabilidad de generar un identificador valido.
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
    // Se obliga al metodo `save` a fallar para comprobar la ruta de error.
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

    // Esta prueba protege el contrato del endpoint cuando hay un problema de persistencia.
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'save failed' });
  });

  test('getUnicoEmpleado busca por id y responde el documento', async () => {
    // Simula la consulta de un empleado puntual.
    const empleado = { _id: 'emp-1', name: 'Ana' };
    Empleado.findById.mockResolvedValue(empleado);

    const res = createResponse();
    await empleadoCtrl.getUnicoEmpleado({ params: { id: 'emp-1' } }, res);

    expect(Empleado.findById).toHaveBeenCalledWith('emp-1');
    expect(res.json).toHaveBeenCalledWith(empleado);
  });

  test('editarEmpleado actualiza campos esperados y confirma la operacion', async () => {
    // No interesa el valor devuelto por la base, sino los parametros enviados al update.
    Empleado.findByIdAndUpdate.mockResolvedValue({});

    const req = {
      params: { id: 'emp-1' },
      body: { name: 'Ana', position: 'QA', office: 'Bogota', salary: 1000 },
    };
    const res = createResponse();

    await empleadoCtrl.editarEmpleado(req, res);

    // Esta prueba protege la forma exacta del update que depende del frontend y del controlador.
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
    // Simula un borrado exitoso en la capa de datos.
    Empleado.findByIdAndDelete.mockResolvedValue({});

    const res = createResponse();
    await empleadoCtrl.eliminarEmpleado({ params: { id: 'emp-1' } }, res);

    // El test asegura que el frontend reciba el mensaje esperado tras eliminar.
    expect(Empleado.findByIdAndDelete).toHaveBeenCalledWith('emp-1');
    expect(res.json).toHaveBeenCalledWith({ status: 'Empleado Eliminado' });
  });
});
