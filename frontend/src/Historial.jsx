import React from "react";
import { useNavigate } from "react-router-dom";

export default function Historial() {
  const navigate = useNavigate();

  // Datos de ejemplo; luego los obtendrás desde la API/backend
  const historial = [
    { id: 1, nombre: "María López", turno: "A-101 (08:00-09:00)", cedula: "V-12.345.678", telefono: "0414-1234567" },
    { id: 2, nombre: "Juan Pérez", turno: "A-102 (09:00-10:00)", cedula: "V-23.456.789", telefono: "0412-7654321" },
    { id: 3, nombre: "Ana Gómez", turno: "B-201 (10:00-11:00)", cedula: "E-30.123.456", telefono: "0424-5550000" },
    { id: 4, nombre: "Carlos Ruiz", turno: "C-305 (11:00-12:00)", cedula: "V-11.987.654", telefono: "0416-9998888" },
  ];

  return (
    <div style={{ padding: 20, minHeight: "100vh", background: "#0b1220", boxSizing: "border-box", color: "#e5e7eb" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ margin: 0, color: "#e5e7eb" }}>Historial de recogidas</h1>
        <div>
          <button onClick={() => navigate(-1)} style={{ marginRight: 8, padding: "8px 12px", borderRadius: 8, background: "#111827", color: "white", border: "none" }}>Volver</button>
        </div>
      </div>

      <div style={{ background: "#0f1724", borderRadius: 8, padding: 12, boxShadow: "0 6px 18px rgba(2,6,23,0.6)" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
            <thead>
              <tr style={{ background: "#0b1220" }}>
                <th style={thStyle}>Nombre</th>
                <th style={thStyle}>Turno asignado</th>
                <th style={thStyle}>Cédula</th>
                <th style={thStyle}>Teléfono</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((h, idx) => (
                <tr key={h.id} style={idx % 2 === 0 ? rowEvenStyle : {}}>
                  <td style={tdStyle}>{h.nombre}</td>
                  <td style={tdStyle}>{h.turno}</td>
                  <td style={tdStyle}>{h.cedula}</td>
                  <td style={tdStyle}>{h.telefono}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* estilos reutilizables */
const thStyle = {
  padding: "12px 14px",
  textAlign: "left",
  fontSize: 14,
  color: "#cbd5e1",
  borderBottom: "1px solid #1f2937",
};

const tdStyle = {
  padding: "12px 14px",
  fontSize: 14,
  color: "#e5e7eb",
  borderBottom: "1px solid #1f2937",
};

const rowEvenStyle = {
  background: "#0f1724",
}