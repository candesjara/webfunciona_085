import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EmployeeForm from "./EmployeeForm";

describe("EmployeeForm", () => {
  // Se guardan las referencias originales para restaurarlas al final y no
  // afectar otras suites de pruebas.
  const originalFetch = global.fetch;
  const originalAlert = global.alert;

  beforeEach(() => {
    // `fetch` y `alert` se reemplazan porque no queremos llamadas reales de red
    // ni ventanas emergentes durante los tests.
    global.fetch = jest.fn();
    global.alert = jest.fn();
  });

  afterEach(() => {
    // Limpia contadores e historial de todas las funciones simuladas.
    jest.clearAllMocks();
  });

  afterAll(() => {
    // Devuelve el entorno global a su estado original cuando termina la suite.
    global.fetch = originalFetch;
    global.alert = originalAlert;
  });

  test("envia un POST al crear un empleado", async () => {
    // Callback que el formulario debe invocar una vez termina el guardado.
    const onSaveComplete = jest.fn();

    // La respuesta del backend se simula con un objeto que solo implementa `json`.
    global.fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ name: "Ana" }),
    });

    // Se renderiza en modo creacion porque `employeeToEdit` es `null`.
    render(<EmployeeForm employeeToEdit={null} onSaveComplete={onSaveComplete} />);

    // Preparacion de datos: se llenan los campos como lo haria una persona usuaria.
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
      target: { value: "1200" },
    });

    // Accion principal: enviar el formulario.
    fireEvent.submit(screen.getByLabelText("employee-form"));

    // `waitFor` espera a que se complete la promesa interna de `fetch`.
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/empleados",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      );
    });

    // Se valida el efecto visible del caso exitoso y la notificacion al componente padre.
    expect(global.alert).toHaveBeenCalledWith("Empleado Ana creado");
    expect(onSaveComplete).toHaveBeenCalledTimes(1);
  });

  test("precarga datos y envia PUT cuando se edita un empleado", async () => {
    const onSaveComplete = jest.fn();
    global.fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({}),
    });

    // Esta vez se renderiza en modo edicion pasando un empleado existente.
    render(
      <EmployeeForm
        employeeToEdit={{
          _id: "emp-1",
          name: "Ana",
          position: "QA",
          office: "Bogota",
          salary: 1200,
        }}
        onSaveComplete={onSaveComplete}
      />
    );

    // La presencia del valor precargado demuestra que el `useEffect` copio los datos al estado local.
    expect(screen.getByDisplayValue("Ana")).toBeInTheDocument();

    // Se modifica solo un campo para simular una edicion parcial.
    fireEvent.change(screen.getByPlaceholderText("Posicion"), {
      target: { value: "Lead QA" },
    });
    fireEvent.submit(screen.getByLabelText("employee-form"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/empleados/emp-1",
        expect.objectContaining({
          method: "PUT",
        })
      );
    });

    // Aunque el backend mockeado no devuelve nombre, el componente reutiliza el estado local.
    expect(global.alert).toHaveBeenCalledWith("Empleado Ana actualizado");
    expect(onSaveComplete).toHaveBeenCalledTimes(1);
  });

  test("limpia el formulario cuando se sale del modo edicion", () => {
    // `rerender` permite simular un cambio de props sin desmontar manualmente el componente.
    const { rerender } = render(
      <EmployeeForm
        employeeToEdit={{
          _id: "emp-1",
          name: "Ana",
          position: "QA",
          office: "Bogota",
          salary: 1200,
        }}
        onSaveComplete={jest.fn()}
      />
    );

    // Al quitar `employeeToEdit`, el componente debe regresar al modo creacion.
    rerender(<EmployeeForm employeeToEdit={null} onSaveComplete={jest.fn()} />);

    // Esta prueba protege la experiencia del usuario: evita que queden datos viejos
    // en pantalla al salir de una edicion.
    expect(screen.getByPlaceholderText("Nombre")).toHaveValue("");
    expect(screen.getByPlaceholderText("Posicion")).toHaveValue("");
    expect(screen.getByPlaceholderText("Oficina")).toHaveValue("");
    expect(screen.getByPlaceholderText("Salario")).toHaveValue(null);
  });
});
