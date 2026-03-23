import React, { useEffect, useState } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Formulario reutilizado para crear y editar empleados. El mismo componente
 * cambia de modo segun `employeeToEdit`, por eso las pruebas cubren ambos
 * caminos y la limpieza del estado local.
 */
function EmployeeForm({ employeeToEdit, onSaveComplete }) {
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [office, setOffice] = useState("");
  const [salary, setSalary] = useState("");

  useEffect(() => {
    if (employeeToEdit) {
      setName(employeeToEdit.name);
      setPosition(employeeToEdit.position);
      setOffice(employeeToEdit.office);
      setSalary(employeeToEdit.salary);
      return;
    }

    setName("");
    setPosition("");
    setOffice("");
    setSalary("");
  }, [employeeToEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const newEmployee = { name, position, office, salary };
    const method = employeeToEdit ? "PUT" : "POST";
    const url = employeeToEdit
      ? `${API_URL}/api/empleados/${employeeToEdit._id}`
      : `${API_URL}/api/empleados`;

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEmployee),
    })
      .then((res) => res.json())
      .then((data) => {
        const nombreMostrar = data.name || name;

        alert(
          employeeToEdit
            ? `Empleado ${nombreMostrar} actualizado`
            : `Empleado ${nombreMostrar} creado`
        );

        setName("");
        setPosition("");
        setOffice("");
        setSalary("");
        onSaveComplete();
      })
      .catch((err) => console.error("Error:", err));
  };

  return (
    <form onSubmit={handleSubmit} aria-label="employee-form">
      <h2>{employeeToEdit ? "Editar Empleado" : "Agregar Empleado"}</h2>

      <input
        type="text"
        placeholder="Nombre"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Posicion"
        value={position}
        onChange={(e) => setPosition(e.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Oficina"
        value={office}
        onChange={(e) => setOffice(e.target.value)}
        required
      />

      <input
        type="number"
        placeholder="Salario"
        value={salary}
        onChange={(e) => setSalary(e.target.value)}
        required
      />

      <button type="submit">
        {employeeToEdit ? "Actualizar" : "Guardar"}
      </button>
    </form>
  );
}

export default EmployeeForm;
