import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import "bootstrap/dist/css/bootstrap.min.css";

// Punto de entrada del frontend React.
//
// Este archivo toma el componente principal `App` y lo monta dentro del nodo
// HTML con id `root`, definido en `public/index.html`.
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  // `StrictMode` activa comprobaciones adicionales en desarrollo para ayudar
  // a detectar efectos secundarios y practicas potencialmente inseguras.
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
