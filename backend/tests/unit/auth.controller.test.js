jest.mock('../../models/user.model', () => {
  const MockUser = jest.fn();
  MockUser.findOne = jest.fn();
  return MockUser;
});

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

const User = require('../../models/user.model');
const bcrypt = require('bcryptjs');
const authController = require('../../controllers/auth.controller');
const { createResponse } = require('../helpers/httpMocks');

describe('auth.controller', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  test('registrar valida campos requeridos', async () => {
    const res = createResponse();

    await authController.registrar({ body: { nombre: '', email: '', password: '' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Todos los campos son obligatorios' });
  });

  test('registrar rechaza usuarios duplicados', async () => {
    User.findOne.mockResolvedValue({ _id: 'user-1' });
    const res = createResponse();

    await authController.registrar(
      { body: { nombre: 'Ana', email: 'ana@mail.com', password: 'secret' } },
      res
    );

    expect(User.findOne).toHaveBeenCalledWith({ email: 'ana@mail.com' });
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ msg: 'El usuario ya existe' });
  });

  test('registrar crea el usuario con password hasheado', async () => {
    User.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue('hashed-password');

    const save = jest.fn().mockResolvedValue(undefined);
    User.mockImplementation(function MockUser(data) {
      Object.assign(this, data, { _id: 'user-1' });
      this.save = save;
    });

    const res = createResponse();

    await authController.registrar(
      { body: { nombre: 'Ana', email: 'ana@mail.com', password: 'secret' } },
      res
    );

    expect(bcrypt.hash).toHaveBeenCalledWith('secret', 10);
    expect(User).toHaveBeenCalledWith({
      nombre: 'Ana',
      email: 'ana@mail.com',
      password: 'hashed-password',
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      msg: 'Usuario registrado correctamente',
      usuario: {
        id: 'user-1',
        nombre: 'Ana',
        email: 'ana@mail.com',
      },
    });
  });

  test('registrar responde 500 si falla una dependencia', async () => {
    User.findOne.mockRejectedValue(new Error('db failed'));
    const res = createResponse();

    await authController.registrar(
      { body: { nombre: 'Ana', email: 'ana@mail.com', password: 'secret' } },
      res
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      msg: 'Error en el servidor',
      error: 'db failed',
    });
  });

  test('login valida email y password requeridos', async () => {
    const res = createResponse();

    await authController.login({ body: { email: '', password: '' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Debe ingresar email y contraseña' });
  });

  test('login rechaza un usuario inexistente', async () => {
    User.findOne.mockResolvedValue(null);
    const res = createResponse();

    await authController.login({ body: { email: 'ana@mail.com', password: 'secret' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Usuario no encontrado' });
  });

  test('login rechaza credenciales invalidas', async () => {
    User.findOne.mockResolvedValue({ password: 'hash' });
    bcrypt.compare.mockResolvedValue(false);

    const res = createResponse();

    await authController.login({ body: { email: 'ana@mail.com', password: 'bad' } }, res);

    expect(bcrypt.compare).toHaveBeenCalledWith('bad', 'hash');
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Credenciales inválidas' });
  });

  test('login devuelve datos del usuario si las credenciales son validas', async () => {
    User.findOne.mockResolvedValue({
      _id: 'user-1',
      nombre: 'Ana',
      email: 'ana@mail.com',
      password: 'hash',
    });
    bcrypt.compare.mockResolvedValue(true);

    const res = createResponse();

    await authController.login({ body: { email: 'ana@mail.com', password: 'secret' } }, res);

    expect(res.json).toHaveBeenCalledWith({
      msg: 'Login exitoso',
      usuario: {
        id: 'user-1',
        nombre: 'Ana',
        email: 'ana@mail.com',
      },
    });
  });
});
