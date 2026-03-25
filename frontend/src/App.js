import React, { useEffect, useState } from "react";
import EmployeeForm from "./components/EmployeeForm";
import EmployeeList from "./components/EmployeeList";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Pantalla principal del frontend.
 *
 * Este componente funciona como coordinador entre el formulario y la tabla:
 * - carga la lista de empleados desde el backend,
 * - guarda esa lista en memoria (estado),
 * - define que empleado se esta editando,
 * - refresca la informacion despues de crear, editar o eliminar.
 */
function App() {
  // Cuando contiene un objeto, el formulario entra en modo edicion.
  // Cuando vale `null`, el formulario queda en modo creacion.
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Contiene los empleados que se muestran en la tabla.
  const [employees, setEmployees] = useState([]);

  const fetchEmployees = () => {
    // Esta funcion se reutiliza en varios momentos para mantener una sola forma
    // de pedir la lista al backend.
    return fetch(`${API_URL}/api/empleados`)
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch((err) => console.error("Error:", err));
  };

  useEffect(() => {
    // Al montar la pantalla por primera vez, se carga la lista inicial.
    fetchEmployees();
  }, []);

  const handleEdit = (employee) => {
    // La tabla delega aqui la seleccion del empleado a editar.
    setSelectedEmployee(employee);
  };

  const handleSaveComplete = () => {
    // Despues de guardar, se limpia la seleccion y se consulta de nuevo la lista
    // para reflejar el estado actual del backend.
    setSelectedEmployee(null);
    fetchEmployees();
  };

  return (
    <div className="container-main">
      <h1>Gestion de Empleados</h1>

      <EmployeeForm
        employeeToEdit={selectedEmployee}
        onSaveComplete={handleSaveComplete}
      />

      <EmployeeList
        employees={employees}
        onEdit={handleEdit}
        onDeleted={fetchEmployees}
      />
    </div>
  );
}

export default App;
