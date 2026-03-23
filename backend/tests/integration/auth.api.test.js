jest.mock('../../database', () => ({}));
jest.mock('../../models/user.model', () => {
  const MockUser = jest.fn();
  MockUser.findOne = jest.fn();
  return MockUser;
});
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

const request = require('supertest');
const User = require('../../models/user.model');
const bcrypt = require('bcryptjs');
const app = require('../../app');

describe('API auth', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  test('POST /api/auth/register valida campos requeridos', async () => {
    const response = await request(app).post('/api/auth/register').send({
      nombre: '',
      email: '',
      password: '',
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ msg: 'Todos los campos son obligatorios' });
  });

  test('POST /api/auth/register registra un usuario nuevo', async () => {
    User.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue('hashed-password');

    const save = jest.fn().mockResolvedValue(undefined);
    User.mockImplementation(function MockUser(data) {
      Object.assign(this, data, { _id: 'user-1' });
      this.save = save;
    });

    const response = await request(app).post('/api/auth/register').send({
      nombre: 'Ana',
      email: 'ana@mail.com',
      password: 'secret',
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      msg: 'Usuario registrado correctamente',
      usuario: {
        id: 'user-1',
        nombre: 'Ana',
        email: 'ana@mail.com',
      },
    });
  });

  test('POST /api/auth/login rechaza credenciales invalidas', async () => {
    User.findOne.mockResolvedValue({
      _id: 'user-1',
      nombre: 'Ana',
      email: 'ana@mail.com',
      password: 'hash',
    });
    bcrypt.compare.mockResolvedValue(false);

    const response = await request(app).post('/api/auth/login').send({
      email: 'ana@mail.com',
      password: 'bad',
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ msg: 'Credenciales inválidas' });
  });

  test('POST /api/auth/login devuelve el usuario autenticado', async () => {
    User.findOne.mockResolvedValue({
      _id: 'user-1',
      nombre: 'Ana',
      email: 'ana@mail.com',
      password: 'hash',
    });
    bcrypt.compare.mockResolvedValue(true);

    const response = await request(app).post('/api/auth/login').send({
      email: 'ana@mail.com',
      password: 'secret',
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      msg: 'Login exitoso',
      usuario: {
        id: 'user-1',
        nombre: 'Ana',
        email: 'ana@mail.com',
      },
    });
  });
});
