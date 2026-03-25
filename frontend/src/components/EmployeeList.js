import React from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Tabla de empleados.
 *
 * Este componente se encarga de mostrar la informacion recibida y reaccionar a
 * dos acciones del usuario:
 * - editar un empleado,
 * - eliminar un empleado.
 *
 * La lista y las funciones de negocio llegan por props desde `App`, por eso
 * este componente se mantiene enfocado en la vista y en disparar eventos.
 */
function EmployeeList({ employees, onEdit, onDeleted }) {
  const handleDelete = (id) => {
    // Antes de borrar se pide confirmacion para reducir el riesgo de eliminaciones accidentales.
    if (!window.confirm("Seguro que deseas eliminar este empleado?")) return;

    fetch(`${API_URL}/api/empleados/${id}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then(() => {
        // Si el backend confirma el borrado, se avisa al usuario y se le pide
        // al componente padre refrescar la lista.
        alert("Empleado eliminado");
        onDeleted();
      })
      .catch((err) => console.error("Error al eliminar:", err));
  };

  return (
    <div>
      <h2>Lista de Empleados</h2>

      {employees.length === 0 ? (
        // Estado vacio para que la interfaz siga siendo explicita cuando aun no hay registros.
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
                  {/* La edicion se delega al componente padre para compartir el estado del empleado seleccionado. */}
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
