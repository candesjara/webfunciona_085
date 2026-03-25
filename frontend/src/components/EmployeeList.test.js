import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EmployeeList from "./EmployeeList";

describe("EmployeeList", () => {
  // Se conservan las referencias reales para restaurarlas al cerrar la suite.
  const originalFetch = global.fetch;
  const originalAlert = global.alert;
  const originalConfirm = global.confirm;

  beforeEach(() => {
    // Se mockean las APIs del navegador usadas por el componente.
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

  test("muestra estado vacio cuando no hay empleados", () => {
    // La lista vacia es importante para que la interfaz no quede sin contexto.
    render(<EmployeeList employees={[]} onEdit={jest.fn()} onDeleted={jest.fn()} />);

    expect(screen.getByText("No hay empleados registrados.")).toBeInTheDocument();
  });

  test("notifica al padre cuando se hace clic en editar", () => {
    const onEdit = jest.fn();

    // Se entrega un unico empleado para simplificar el escenario.
    render(
      <EmployeeList
        employees={[
          {
            _id: "emp-1",
            name: "Ana",
            position: "QA",
            office: "Bogota",
            salary: 1200,
          },
        ]}
        onEdit={onEdit}
        onDeleted={jest.fn()}
      />
    );

    // La accion importante es el clic del usuario en el boton de editar.
    fireEvent.click(screen.getByText("Editar"));

    // El componente no edita por si mismo; solo informa que empleado fue elegido.
    expect(onEdit).toHaveBeenCalledWith(
      expect.objectContaining({ _id: "emp-1", name: "Ana" })
    );
  });

  test("no elimina si el usuario cancela la confirmacion", () => {
    // Se simula que la persona usuaria cancela la accion.
    global.confirm.mockReturnValue(false);

    render(
      <EmployeeList
        employees={[
          {
            _id: "emp-1",
            name: "Ana",
            position: "QA",
            office: "Bogota",
            salary: 1200,
          },
        ]}
        onEdit={jest.fn()}
        onDeleted={jest.fn()}
      />
    );

    fireEvent.click(screen.getByText("Eliminar"));

    // Si no hay confirmacion, no debe intentarse borrar en el backend.
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("elimina un empleado confirmado y refresca la lista", async () => {
    const onDeleted = jest.fn();

    // Esta vez la persona confirma la eliminacion, por lo que el flujo debe continuar.
    global.confirm.mockReturnValue(true);
    global.fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ status: "Empleado Eliminado" }),
    });

    render(
      <EmployeeList
        employees={[
          {
            _id: "emp-1",
            name: "Ana",
            position: "QA",
            office: "Bogota",
            salary: 1200,
          },
        ]}
        onEdit={jest.fn()}
        onDeleted={onDeleted}
      />
    );

    fireEvent.click(screen.getByText("Eliminar"));

    // Se espera la llamada asincronica al backend.
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/empleados/emp-1",
        { method: "DELETE" }
      );
    });

    // Esta prueba protege el flujo completo de borrado visible para el usuario.
    expect(global.alert).toHaveBeenCalledWith("Empleado eliminado");
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });
});
