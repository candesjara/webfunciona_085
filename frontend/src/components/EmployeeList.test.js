import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EmployeeList from "./EmployeeList";

describe("EmployeeList", () => {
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

  test("muestra estado vacio cuando no hay empleados", () => {
    render(<EmployeeList employees={[]} onEdit={jest.fn()} onDeleted={jest.fn()} />);

    expect(screen.getByText("No hay empleados registrados.")).toBeInTheDocument();
  });

  test("notifica al padre cuando se hace clic en editar", () => {
    const onEdit = jest.fn();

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

    fireEvent.click(screen.getByText("Editar"));

    expect(onEdit).toHaveBeenCalledWith(
      expect.objectContaining({ _id: "emp-1", name: "Ana" })
    );
  });

  test("no elimina si el usuario cancela la confirmacion", () => {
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

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("elimina un empleado confirmado y refresca la lista", async () => {
    const onDeleted = jest.fn();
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

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/empleados/emp-1",
        { method: "DELETE" }
      );
    });

    expect(global.alert).toHaveBeenCalledWith("Empleado eliminado");
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });
});
