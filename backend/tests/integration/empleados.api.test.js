jest.mock('../../database', () => ({}));
jest.mock('../../models/empleado', () => {
  const MockEmpleado = jest.fn();
  MockEmpleado.find = jest.fn();
  MockEmpleado.findById = jest.fn();
  MockEmpleado.findByIdAndUpdate = jest.fn();
  MockEmpleado.findByIdAndDelete = jest.fn();
  return MockEmpleado;
});

const request = require('supertest');
const Empleado = require('../../models/empleado');
const app = require('../../app');

describe('API empleados', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/empleados devuelve la lista actual', async () => {
    Empleado.find.mockResolvedValue([{ _id: '1', name: 'Ana' }]);

    const response = await request(app).get('/api/empleados');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ _id: '1', name: 'Ana' }]);
  });

  test('POST /api/empleados crea un empleado', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    Empleado.mockImplementation(function MockEmpleado(data) {
      Object.assign(this, data, { _id: 'emp-1' });
      this.save = save;
    });

    const response = await request(app).post('/api/empleados').send({
      _id: '',
      name: 'Ana',
      position: 'QA',
      office: 'Bogota',
      salary: 1200,
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      _id: 'emp-1',
      name: 'Ana',
      position: 'QA',
      office: 'Bogota',
      salary: 1200,
    });
  });

  test('POST /api/empleados responde 500 ante error de persistencia', async () => {
    Empleado.mockImplementation(function MockEmpleado() {
      this.save = jest.fn().mockRejectedValue(new Error('save failed'));
    });

    const response = await request(app).post('/api/empleados').send({
      name: 'Ana',
      position: 'QA',
      office: 'Bogota',
      salary: 1200,
    });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'save failed' });
  });

  test('GET /api/empleados/:id devuelve un empleado puntual', async () => {
    Empleado.findById.mockResolvedValue({ _id: 'emp-1', name: 'Ana' });

    const response = await request(app).get('/api/empleados/emp-1');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ _id: 'emp-1', name: 'Ana' });
  });

  test('PUT /api/empleados/:id actualiza el empleado solicitado', async () => {
    Empleado.findByIdAndUpdate.mockResolvedValue({});

    const response = await request(app).put('/api/empleados/emp-1').send({
      name: 'Ana',
      position: 'Lead QA',
      office: 'Bogota',
      salary: 1500,
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'Empleado Actualizado' });
  });

  test('DELETE /api/empleados/:id elimina el empleado solicitado', async () => {
    Empleado.findByIdAndDelete.mockResolvedValue({});

    const response = await request(app).delete('/api/empleados/emp-1');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'Empleado Eliminado' });
  });
});
