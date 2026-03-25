import React, { useEffect, useState } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Formulario reutilizado para crear y editar empleados.
 *
 * La misma interfaz sirve para dos flujos:
 * - crear un registro nuevo,
 * - editar un registro existente.
 *
 * La diferencia depende de la prop `employeeToEdit`:
 * - si viene un empleado, el formulario se rellena y envia un `PUT`,
 * - si viene `null`, el formulario queda vacio y envia un `POST`.
 */
function EmployeeForm({ employeeToEdit, onSaveComplete }) {
  // Cada input mantiene su propio estado para reflejar lo que escribe la persona usuaria.
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [office, setOffice] = useState("");
  const [salary, setSalary] = useState("");

  useEffect(() => {
    // Si llega un empleado desde el componente padre, se precargan los campos.
    if (employeeToEdit) {
      setName(employeeToEdit.name);
      setPosition(employeeToEdit.position);
      setOffice(employeeToEdit.office);
      setSalary(employeeToEdit.salary);
      return;
    }

    // Si no hay empleado seleccionado, se limpia el formulario y vuelve al modo creacion.
    setName("");
    setPosition("");
    setOffice("");
    setSalary("");
  }, [employeeToEdit]);

  const handleSubmit = (e) => {
    // Evita que el navegador recargue la pagina al enviar el formulario.
    e.preventDefault();

    // Este objeto sera enviado como cuerpo JSON al backend.
    const newEmployee = { name, position, office, salary };

    // El metodo y la URL dependen del modo actual del formulario.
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
        // Si el backend devuelve un nombre actualizado se usa ese; si no,
        // se reutiliza el valor local para construir el mensaje al usuario.
        const nombreMostrar = data.name || name;

        alert(
          employeeToEdit
            ? `Empleado ${nombreMostrar} actualizado`
            : `Empleado ${nombreMostrar} creado`
        );

        // Tras guardar se limpian los campos y se notifica al componente padre
        // para que refresque la lista.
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
