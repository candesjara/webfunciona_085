import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  // Como `App` coordina peticiones de red y mensajes del navegador, se guardan
  // las referencias originales para restaurarlas al final de la suite.
  const originalFetch = global.fetch;
  const originalAlert = global.alert;
  const originalConfirm = global.confirm;

  beforeEach(() => {
    // Se mockean las APIs globales usadas por la pantalla.
    global.fetch = jest.fn();
    global.alert = jest.fn();
    global.confirm = jest.fn();
  });

  afterEach(() => {
    // Limpia el historial de todas las funciones simuladas.
    jest.clearAllMocks();
  });

  afterAll(() => {
    global.fetch = originalFetch;
    global.alert = originalAlert;
    global.confirm = originalConfirm;
  });

  test("carga y muestra empleados al iniciar", async () => {
    // La primera llamada de `fetch` simula la carga inicial del listado.
    global.fetch.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValue([
        {
          _id: "emp-1",
          name: "Ana",
          position: "QA",
          office: "Bogota",
          salary: 1000,
        },
      ]),
    });

    render(<App />);

    // Si el nombre aparece en pantalla, el flujo de carga inicial funciono.
    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/empleados"
    );
  });

  test("permite seleccionar un empleado para editar desde la tabla", async () => {
    // Se prepara una lista inicial con un unico empleado para simplificar el escenario.
    global.fetch.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValue([
        {
          _id: "emp-1",
          name: "Ana",
          position: "QA",
          office: "Bogota",
          salary: 1000,
        },
      ]),
    });

    render(<App />);

    // El clic en "Editar" debe subir la informacion del empleado al formulario.
    fireEvent.click(await screen.findByText("Editar"));

    // Estas expectativas comprueban que el formulario entro realmente en modo edicion.
    expect(screen.getByDisplayValue("Ana")).toBeInTheDocument();
    expect(screen.getByDisplayValue("QA")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Actualizar" })).toBeInTheDocument();
  });

  test("refresca la lista despues de crear un empleado", async () => {
    // Se encadenan tres respuestas para representar el flujo real:
    // 1. carga inicial vacia,
    // 2. creacion exitosa,
    // 3. recarga con el nuevo empleado visible.
    global.fetch
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue([]),
      })
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue({ name: "Ana" }),
      })
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue([
          {
            _id: "emp-1",
            name: "Ana",
            position: "QA",
            office: "Bogota",
            salary: 1000,
          },
        ]),
      });

    render(<App />);

    // Preparacion de datos en el formulario.
    fireEvent.change(screen.getByPlaceholderText("Nombre"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByPlaceholderText("Posicion"), {
      target: { value: "QA" },
    });
    fireEvent.change(screen.getByPlaceholderText("Oficina"), {
      target: { value: "Bogota" },
    });
    fireEvent.change(screen.getByPlaceholderText("Salario"), {
      target: { value: "1000" },
    });

    // Accion principal del caso de uso: guardar un nuevo empleado.
    fireEvent.submit(screen.getByLabelText("employee-form"));

    await waitFor(() => {
      // La segunda llamada es el POST disparado por el formulario.
      expect(global.fetch).toHaveBeenNthCalledWith(
        2,
        "http://localhost:3000/api/empleados",
        expect.objectContaining({
          method: "POST",
        })
      );
    });

    // Si el nombre aparece despues del submit, la recarga posterior funciono bien.
    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(global.alert).toHaveBeenCalledWith("Empleado Ana creado");
  });

  test("registra el error si falla la carga inicial", async () => {
    // Se espia la consola para confirmar que el error queda trazado para depuracion.
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch.mockRejectedValueOnce(new Error("network failed"));

    render(<App />);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    consoleErrorSpy.mockRestore();
  });
});
