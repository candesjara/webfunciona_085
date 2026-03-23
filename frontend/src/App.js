import React, { useEffect, useState } from "react";
import EmployeeForm from "./components/EmployeeForm";
import EmployeeList from "./components/EmployeeList";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Orquesta la carga inicial, la seleccion para edicion y el refresco posterior
 * a guardar o eliminar. Las pruebas de integracion del frontend se centran aqui
 * porque es donde vive el estado compartido entre formulario y tabla.
 */
function App() {
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employees, setEmployees] = useState([]);

  const fetchEmployees = () => {
    return fetch(`${API_URL}/api/empleados`)
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch((err) => console.error("Error:", err));
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
  };

  const handleSaveComplete = () => {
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
