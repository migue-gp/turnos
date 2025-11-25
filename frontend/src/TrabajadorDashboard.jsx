import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTurnos, createTurno, getHistorialByUsuario } from "./services/api";
import "./trabajador.css";

export default function TrabajadorDashboard() {
  const navigate = useNavigate();

  // Obtener usuario del localStorage (guardado en login)
  const usuarioStorage = localStorage.getItem("usuario");
  const currentWorker = usuarioStorage ? JSON.parse(usuarioStorage) : { id: null, nombre: "Usuario" };

  // Estados principales
  const [upcoming, setUpcoming] = useState([]);
  const [active, setActive] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canAdd, setCanAdd] = useState(true);

  // Estado para agregar turno
  const [showAddTurnView, setShowAddTurnView] = useState(false);
  const [form, setForm] = useState({ nombre: "", cedula: "", telefono: "" });

  // Cargar turnos e historial al montar
  useEffect(() => {
    loadTurnos();
    loadHistorial();
  }, []);

  const loadTurnos = async () => {
    try {
      setLoading(true);
      const data = await getTurnos();
      if (data && data.length > 0) {
        setActive(data[0]);
        setUpcoming(data.slice(1));
      } else {
        setActive(null);
        setUpcoming([]);
      }
      setError("");
    } catch (err) {
      setError(`Error cargando turnos: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadHistorial = async () => {
    try {
      if (!currentWorker.id) return;
      const data = await getHistorialByUsuario(currentWorker.id);
      // Mostrar solo últimos 2 turnos en historial
      setHistory(data.slice(0, 2));
    } catch (err) {
      console.error("Error cargando historial:", err);
    }
  };

  const handleAddTurn = async (e) => {
    e && e.preventDefault();
    if (!form.nombre.trim() || !form.cedula.trim() || !form.telefono.trim()) {
      setError("Por favor complete todos los campos.");
      return;
    }

    try {
      setLoading(true);
      const assignedModule = autoAssignModule();
      
      // Crear turno en backend
      await createTurno({
        id_usuario: currentWorker.id,
        numero: generateTurnNumber(),
        cliente: form.nombre,
        cedula: form.cedula,
        telefono: form.telefono,
        modulo: assignedModule,
        fecha_hora_inicio: new Date().toISOString()
      });

      setError("");
      setForm({ nombre: "", cedula: "", telefono: "" });
      alert("Turno agregado exitosamente");
      loadTurnos(); // Recargar lista de turnos
    } catch (err) {
      setError(`Error al agregar turno: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Helpers y handlers faltantes
  const handleFormChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const generateTurnNumber = () => {
    const all = [ ...(upcoming || []), ...(history || []), ...(active ? [active] : []) ];
    const maxId = all.reduce((m, it) => Math.max(m, it.id || 0), 0);
    return `P-${(maxId + 1).toString().padStart(3, "0")}`;
  };

  const autoAssignModule = () => {
    const modules = ["Módulo 1", "Módulo 2", "Módulo 3", "Módulo 4"];
    const counts = modules.map(() => 0);
    const all = [ ...(upcoming || []), ...(history || []), ...(active ? [active] : []) ];
    all.forEach((t) => {
      const idx = modules.indexOf(t.modulo);
      if (idx >= 0) counts[idx]++;
    });
    let min = counts[0];
    let minIdx = 0;
    for (let i = 1; i < counts.length; i++) {
      if (counts[i] < min) { min = counts[i]; minIdx = i; }
    }
    return modules[minIdx];
  };

  const openModal = () => {
    if (!canAdd) {
      alert("No tiene permiso para agregar turnos. Contacte al administrador.");
      return;
    }
    setShowAddTurnView(true);
  };

  const closeModal = () => {
    setShowAddTurnView(false);
    setForm({ nombre: "", cedula: "", telefono: "" });
  };

  const pasarTurno = () => {
    if (!active) return;
    setUpcoming((prev) => {
      const next = [...prev, active];
      const newActive = next.shift() || null;
      setActive(newActive);
      return newActive ? next : [];
    });
  };

  const marcarAtendido = () => {
    if (!active) return;
    setHistory((h) => [{ ...active, atendidoEn: new Date().toISOString() }, ...h].slice(0, 2));
    setUpcoming((prev) => {
      const newActive = prev.length ? prev[0] : null;
      setActive(newActive);
      return prev.slice(1);
    });
  };

  const irHistorial = () => navigate("/historial");

  return (
    <div className="trabajador-app">
      <aside className="sidebar" aria-label="Navegación">
        <h3 style={{ marginTop: 0 }}>Panel trabajador</h3>
        <nav style={{ marginTop: 16 }}>
          <button className="btn" style={{ width: "100%", marginBottom: 10, color: "#ffffff" }} onClick={() => setShowAddTurnView(false)}>Turnos</button>
            <button
              className="btn-ghost"
              style={{ width: "100%", marginBottom: 10, color: "#ffffffff", opacity: canAdd ? 1 : 0.5, cursor: canAdd ? 'pointer' : 'not-allowed' }}
              onClick={openModal}
              disabled={!canAdd}
            >
              Agregar turno
            </button>
            {!canAdd && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#ffffffff' }}>Opción deshabilitada por el administrador</div>
            )}
          <button className="btn-ghost" style={{ width: "100%", marginBottom: 10, color: "#ffffffff"}} onClick={irHistorial}>Historial de Turnos</button>
        </nav>
        <div style={{ marginTop: 12, fontSize: 12, opacity: 0.9 }}>
          <div>Módulo actual</div>
          <div style={{ fontWeight: 700, marginTop: 8 }}>{active ? active.modulo : '—'}</div>
        </div>
      </aside>

      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: 0, color: '#e5e7eb' }}>Turnos — Área de trabajo</h1>
            <p style={{ margin: '6px 0 0', color: '#94a3b8' }}>Trabajador: <strong>{currentWorker.nombre}</strong> • Módulo: <strong>{currentWorker.moduloAsignado}</strong></p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-ghost" onClick={() => navigate('/login')}>Volver</button>
            <button className="btn" style= {{color: "#ffffff"}} onClick={() => alert('Sincronizar (placeholder)')}>Sincronizar</button>
          </div>
        </div>

        {showAddTurnView ? (
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, color: '#e5e7eb' }}>Agregar nuevo turno</h2>
              <button className="btn-ghost" onClick={closeModal}>← Volver</button>
            </div>

            <div className="list-card" style={{ maxWidth: '600px' }}>
              <form onSubmit={handleAddTurn} style={{ display: 'grid', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 13, color: '#cbd5e1', display: 'block', marginBottom: 6 }}>Nombre</label>
                  <input className="form-input" value={form.nombre} onChange={(e) => handleFormChange('nombre', e.target.value)} required />
                </div>

                <div>
                  <label style={{ fontSize: 13, color: '#cbd5e1', display: 'block', marginBottom: 6 }}>Cédula</label>
                  <input className="form-input" value={form.cedula} onChange={(e) => handleFormChange('cedula', e.target.value)} required />
                </div>

                <div>
                  <label style={{ fontSize: 13, color: '#cbd5e1', display: 'block', marginBottom: 6 }}>Teléfono</label>
                  <input className="form-input" value={form.telefono} onChange={(e) => handleFormChange('telefono', e.target.value)} required />
                </div>

                <div>
                  <label style={{ fontSize: 13, color: '#cbd5e1', display: 'block', marginBottom: 6 }}>Módulo asignado</label>
                  <div style={{ fontSize: 13, color: '#cbd5e1', padding: 10, borderRadius: 6, border: '1px solid #1f2937', background: '#0b1220' }}>
                    <strong>{autoAssignModule()}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                  <button type="button" onClick={closeModal} className="btn-ghost">Cancelar</button>
                  <button type="submit" className="btn" style={{ background: '#0ea5e9' }}>Agregar turno</button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="layout" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, marginTop: 18 }}>
            <div>
              <section aria-labelledby="activo">
                <h2 id="activo" style={{ color: '#e5e7eb' }}>Turno actual</h2>
                {active ? (
                  <div className="active-card" role="region" aria-live="polite">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 36, fontWeight: 900 }}>{active.numero}</div>
                        <div style={{ marginTop: 6, opacity: 0.95 }}>{active.cliente}</div>
                        <div style={{ marginTop: 6, opacity: 0.85 }}>Ventana: {active.ventana}</div>
                        <div style={{ marginTop: 6, opacity: 0.85 }}>Módulo: {active.modulo}</div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <button className="btn" style={{fontSize: "1.5rem", borderColor: "#ffffff"}} onClick={marcarAtendido}>Marcar atendido</button>
                        <button className="btn-ghost" onClick={pasarTurno}>Pasar turno</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="list-card">No hay ningún turno en atención.</div>
                )}
              </section>

              <section style={{ marginTop: 18 }}>
                <h3 style={{ color: '#e5e7eb' }}>Próximos turnos</h3>
                {upcoming.length ? (
                  upcoming.map((t) => (
                    <div key={t.id} className="list-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{t.numero} — {t.cliente}</div>
                        <div className="muted">{t.ventana} · {t.modulo}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn-ghost" onClick={() => {
                          setUpcoming((prev) => {
                            const newUpcoming = prev.filter(x => x.id !== t.id);
                            if (active) newUpcoming.unshift(active);
                            setActive(t);
                            return newUpcoming;
                          });
                        }}>Poner activo</button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="list-card">No hay próximos turnos.</div>
                )}
              </section>
            </div>

            <aside>
              <div className="list-card">
                <h4 style={{ marginTop: 0, color: '#e5e7eb' }}>Historial reciente</h4>
                {history.length ? (
                  history.slice(0, 2).map(h => (
                    <div key={h.id} style={{ fontSize: 13, marginBottom: 8 }}>
                      <div style={{ fontWeight: 700 }}>{h.numero} — {h.cliente}</div>
                      <div className="muted">{new Date(h.atendidoEn).toLocaleString()}</div>
                    </div>
                  ))
                ) : (
                  <div className="muted">Sin registros todavía</div>
                )}
              </div>

              <div className="list-card" style={{ marginTop: 12 }}>
                <h4 style={{ marginTop: 0, color: '#e5e7eb' }}>Info rápida</h4>
                <div className="muted">
                  Turnos en cola: <strong>{upcoming.length}</strong><br />
                  Turnos atendidos: <strong>{history.length}</strong>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}