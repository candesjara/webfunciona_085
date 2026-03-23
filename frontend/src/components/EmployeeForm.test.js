import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EmployeeForm from "./EmployeeForm";

describe("EmployeeForm", () => {
  const originalFetch = global.fetch;
  const originalAlert = global.alert;

  beforeEach(() => {
    global.fetch = jest.fn();
    global.alert = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    global.fetch = originalFetch;
    global.alert = originalAlert;
  });

  test("envia un POST al crear un empleado", async () => {
    const onSaveComplete = jest.fn();
    global.fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ name: "Ana" }),
    });

    render(<EmployeeForm employeeToEdit={null} onSaveComplete={onSaveComplete} />);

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

    fireEvent.submit(screen.getByLabelText("employee-form"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/api/empleados",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      );
    });

    expect(global.alert).toHaveBeenCalledWith("Empleado Ana creado");
    expect(onSaveComplete).toHaveBeenCalledTimes(1);
  });

  test("precarga datos y envia PUT cuando se edita un empleado", async () => {
    const onSaveComplete = jest.fn();
    global.fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({}),
    });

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

    expect(screen.getByDisplayValue("Ana")).toBeInTheDocument();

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

    expect(global.alert).toHaveBeenCalledWith("Empleado Ana actualizado");
    expect(onSaveComplete).toHaveBeenCalledTimes(1);
  });

  test("limpia el formulario cuando se sale del modo edicion", () => {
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

    rerender(<EmployeeForm employeeToEdit={null} onSaveComplete={jest.fn()} />);

    expect(screen.getByPlaceholderText("Nombre")).toHaveValue("");
    expect(screen.getByPlaceholderText("Posicion")).toHaveValue("");
    expect(screen.getByPlaceholderText("Oficina")).toHaveValue("");
    expect(screen.getByPlaceholderText("Salario")).toHaveValue(null);
  });
});
