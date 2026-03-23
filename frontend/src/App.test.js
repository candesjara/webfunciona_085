import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  const originalFetch = global.fetch;
  const originalAlert = global.alert;
  const originalConfirm = global.confirm;

  beforeEach(() => {
    global.fetch = jest.fn();
    global.alert = jest.fn();
    global.confirm = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    global.fetch = originalFetch;
    global.alert = originalAlert;
    global.confirm = originalConfirm;
  });

  test("carga y muestra empleados al iniciar", async () => {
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

    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/empleados"
    );
  });

  test("permite seleccionar un empleado para editar desde la tabla", async () => {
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

    fireEvent.click(await screen.findByText("Editar"));

    expect(screen.getByDisplayValue("Ana")).toBeInTheDocument();
    expect(screen.getByDisplayValue("QA")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Actualizar" })).toBeInTheDocument();
  });

  test("refresca la lista despues de crear un empleado", async () => {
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
    fireEvent.submit(screen.getByLabelText("employee-form"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenNthCalledWith(
        2,
        "http://localhost:3000/api/empleados",
        expect.objectContaining({
          method: "POST",
        })
      );
    });

    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(global.alert).toHaveBeenCalledWith("Empleado Ana creado");
  });

  test("registra el error si falla la carga inicial", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch.mockRejectedValueOnce(new Error("network failed"));

    render(<App />);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    consoleErrorSpy.mockRestore();
  });
});
