import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTurnos, getHistorial } from "./services/api";
import "./dashboard.css";

export default function Dashboard({ onLogin }) {
    const navigate = useNavigate();
    const navHeight = 64;
    const [currentPickups, setCurrentPickups] = useState([]);
    const [pastPickups, setPastPickups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Cargar turnos e historial al montar
    useEffect(() => {
      loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [turnosData, historialData] = await Promise.all([
          getTurnos(),
          getHistorial()
        ]);
        
        // Turnos actuales (próximos)
        setCurrentPickups(turnosData.slice(0, 4) || []);
        
        // Historial (turnos pasados) - mostrar últimos 4
        setPastPickups(historialData.slice(0, 4) || []);
        
        setError("");
      } catch (err) {
        setError(`Error cargando datos: ${err.message}`);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const handleLogin = () => {
        if (typeof onLogin === "function") {
            onLogin();
        } else {
            navigate("/login");
        }
    };

    // Último turno agregado — se muestra como "Turno en atención"
    const activePickup = currentPickups.length ? currentPickups[currentPickups.length - 1] : null;

    const goToModule = (pickupId) => {
        // Navega al módulo donde se asignó el turno de recogida
        navigate(`/modulo/${pickupId}`);
    };

    const markAttended = (pickup) => {
        // placeholder: acción para marcar como atendido
        alert(`Marcar como atendido: ${pickup.numero} — ${pickup.cliente}`);
    };

    // Using CSS classes from dashboard.css for layout and theme

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="brand">Web Turnos</div>
                <div>
                    <button className="btn-primary" onClick={handleLogin}>Login</button>
                </div>
            </nav>

            <main className="dashboard-main">
                {loading && <div style={{ background: "#1e3a8a", color: "#93c5fd", padding: 12, borderRadius: 6, marginBottom: 16 }}>Cargando...</div>}
                {error && <div style={{ background: "#7f1d1d", color: "#fca5a5", padding: 12, borderRadius: 6, marginBottom: 16 }}>{error}</div>}
                
                <div className="dashboard-layout">
                    {/* Columna principal: turnos actuales y historial */}
                    <div>
                        <section aria-labelledby="turnos-recogida">
                            <h2 id="turnos-recogida">Turnos de recogida actuales</h2>
                            <p>Lista de turnos actuales.</p>

                            <div className="card-grid">
                                {currentPickups.map((p) => (
                                    <div key={p.id} className="pickup-card">
                                        <div>
                                            <div className="pickup-num">{p.numero}</div>
                                            <div style={{ marginTop: 6, fontWeight: 700 }}>{p.ventana}</div>
                                            <div className="pickup-mod">{p.modulo}</div>
                                            <div style={{ marginTop: 8 }}>Cliente: <strong>{p.cliente}</strong></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section aria-labelledby="historial-recogida" style={{ marginTop: 24 }}>
                            <h2 id="historial-recogida">Historial de recogidas</h2>
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Turno</th>
                                        <th>Cliente</th>
                                        <th>Módulo</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pastPickups.map((p) => (
                                        <tr key={p.id}>
                                            <td>{p.fecha}</td>
                                            <td>{p.numero}</td>
                                            <td>{p.cliente}</td>
                                            <td>{p.modulo}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    </div>

                    {/* Columna lateral: turno en atención */}
                    <div>
                        <h2>Turno en atención</h2>
                        {activePickup ? (
                            <div className="active-card">
                                <div className="numero">{activePickup.numero}</div>
                                <div className="small-text">Ventana: {activePickup.ventana}</div>
                                <div className="small-text">Cliente: {activePickup.cliente}</div>
                                <div style={{ marginTop: 12 }}></div>
                            </div>
                        ) : (
                            <div style={{ opacity: 0.6, padding: 12 }}>No hay turnos activos en este momento.</div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
