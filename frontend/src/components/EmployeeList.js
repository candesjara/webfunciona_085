import React from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Tabla simple de empleados. Las pruebas se enfocan en las interacciones
 * relevantes: vista vacia, edicion delegada al padre y eliminacion confirmada.
 */
function EmployeeList({ employees, onEdit, onDeleted }) {
  const handleDelete = (id) => {
    if (!window.confirm("Seguro que deseas eliminar este empleado?")) return;

    fetch(`${API_URL}/api/empleados/${id}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then(() => {
        alert("Empleado eliminado");
        onDeleted();
      })
      .catch((err) => console.error("Error al eliminar:", err));
  };

  return (
    <div>
      <h2>Lista de Empleados</h2>

      {employees.length === 0 ? (
        <p>No hay empleados registrados.</p>
      ) : (
        <table border="1" cellPadding="5">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Posicion</th>
              <th>Oficina</th>
              <th>Salario</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td>{emp.name}</td>
                <td>{emp.position}</td>
                <td>{emp.office}</td>
                <td>${emp.salary}</td>
                <td>
                  <button onClick={() => onEdit(emp)}>Editar</button>
                  <button
                    onClick={() => handleDelete(emp._id)}
                    style={{ marginLeft: "10px" }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default EmployeeList;
