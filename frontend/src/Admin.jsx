import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  getUsuarios, 
  createUsuario, 
  updateUsuario, 
  deleteUsuario,
  getHistorial 
} from "./services/api";
import "./admin.css";

export default function Admin() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("permisos");
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newTurn, setNewTurn] = useState({ numero: "", cliente: "", ventana: "", modulo: "" });

  // Módulos del sistema
  const [modules, setModules] = useState([
    { id: 1, name: "Módulo 1", active: true, assignedId: null },
    { id: 2, name: "Módulo 2", active: true, assignedId: null },
    { id: 3, name: "Módulo 3", active: false, assignedId: null },
  ]);
  const [newModuleName, setNewModuleName] = useState("");
  const [historial, setHistorial] = useState([]);

  // Cargar trabajadores al montar componente
  useEffect(() => {
    loadWorkers();
    loadHistorial();
  }, []);

  const loadWorkers = async () => {
    setLoading(true);
    try {
      const data = await getUsuarios();
      // Mapear datos de API a formato esperado por el componente
      const mappedWorkers = data.map(u => ({
        id: u.id,
        nombre: u.nombre,
        apellido: u.apellido || "",
        tipoDoc: u.documento_tipo || "CC",
        documento: u.documento,
        email: u.email,
        telefono: u.telefono || "",
        afiliacion: u.afiliacion || "",
        permisos: {
          agregar_turnos: u.permisos?.agregar_turnos || false,
          ver_historial: u.permisos?.ver_historial || false
        }
      }));
      setWorkers(mappedWorkers);
      setError("");
    } catch (err) {
      setError(`Error cargando trabajadores: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadHistorial = async () => {
    try {
      const data = await getHistorial();
      setHistorial(data);
    } catch (err) {
      console.error("Error cargando historial:", err);
    }
  };

  const addModule = (name) => {
    if (!name || !name.trim()) return;
    // Validar que no exista un módulo con el mismo nombre
    if (modules.some(m => m.name.toLowerCase() === name.trim().toLowerCase())) {
      alert(`El módulo "${name.trim()}" ya existe.`);
      return;
    }
    const nextId = Math.max(0, ...modules.map(m => m.id)) + 1;
    setModules((prev) => [...prev, { id: nextId, name: name.trim(), active: true, assignedId: null }]);
    setNewModuleName("");
  };

  const toggleModuleActive = (id) => {
    setModules((prev) => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  };

  const removeModule = (id) => {
    setModules((prev) => prev.filter(m => m.id !== id));
  };

  const assignWorkerToModule = (moduleId, workerId) => {
    setModules((prev) => prev.map(m => m.id === moduleId ? { ...m, assignedId: workerId ? Number(workerId) : null } : m));
  };
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteManyModal, setShowDeleteManyModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditPerfilModal, setShowEditPerfilModal] = useState(false);
  const [showEditPermisosModal, setShowEditPermisosModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [newWorkerForm, setNewWorkerForm] = useState({ nombre: "", apellido: "", tipoDoc: "CC", documento: "", email: "", telefono: "", afiliacion: "", contrasena: "", confirmarContrasena: "" });
  const [editWorkerForm, setEditWorkerForm] = useState({ nombre: "", apellido: "", tipoDoc: "CC", documento: "", email: "", telefono: "", afiliacion: "", permisos: {} });
  const [newModuleNumber, setNewModuleNumber] = useState("");

  // Función para alternar permisos
  const togglePermiso = (workerId, permiso) => {
    setWorkers((prev) =>
      prev.map((worker) =>
        worker.id === workerId
          ? { ...worker, permisos: { ...worker.permisos, [permiso]: !worker.permisos[permiso] } }
          : worker
      )
    );
  };

  // Función para agregar un nuevo turno
  const handleAddTurn = () => {
    if (!newTurn.numero || !newTurn.cliente || !newTurn.ventana || !newTurn.modulo) {
      alert("Por favor completa todos los campos");
      return;
    }
    alert(`Turno ${newTurn.numero} agregado para ${newTurn.cliente}`);
    setNewTurn({ numero: "", cliente: "", ventana: "", modulo: "" });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#0b1220" }}>

      {/* Panel Lateral */}
      <aside className="sidebar" aria-label="Navegación admin">
        <h3 style={{ marginTop: 0, fontSize: 18 }}>Panel Administrador</h3>
        <nav style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            className={`sidebar-btn ${activeSection === "permisos" ? "active" : ""}`}
            style={{ width: "100%", textAlign: "left" }}
            onClick={() => setActiveSection("permisos")}
          >
            Gestionar Permisos
          </button>
          <button
            className={`sidebar-btn ${activeSection === "modulos" ? "active" : ""}`}
            style={{ width: "100%", textAlign: "left" }}
            onClick={() => setActiveSection("modulos")}
          >
            Módulos
          </button>
          <button
            className={`sidebar-btn ${activeSection === "asignar_modulos" ? "active" : ""}`}
            style={{ width: "100%", textAlign: "left" }}
            onClick={() => setActiveSection("asignar_modulos")}
          >
            Asignar módulos
          </button>
          <button
            className={`sidebar-btn ${activeSection === "trabajadores" ? "active" : ""}`}
            style={{ width: "100%", textAlign: "left" }}
            onClick={() => setActiveSection("trabajadores")}
          >
            Ver Trabajadores
          </button>
          <button
            className={`sidebar-btn ${activeSection === "historial" ? "active" : ""}`}
            style={{ width: "100%", textAlign: "left" }}
            onClick={() => setActiveSection("historial")}
          >
            Ver Historial
          </button>
        </nav>

        <div style={{ marginTop: 24, borderTop: "1px solid #475569", paddingTop: 16 }}>
          <button className="btn-ghost" style={{ width: "100%" }} onClick={() => navigate("/login")}>
            ← Volver
          </button>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="main">
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: 0, color: "#e5e7eb" }}>Administración</h1>
          <p style={{ margin: "6px 0 0", color: "#94a3b8" }}>
            {activeSection === "permisos" && "Gestiona los permisos de los trabajadores"}
            {activeSection === "turnos" && "Agrega nuevos turnos al sistema"}
            {activeSection === "trabajadores" && "Consulta la información de todos los trabajadores"}
            {activeSection === "historial" && "Revisa el historial completo de turnos"}
          </p>
        </div>

        {/* Mensajes de estado */}
        {error && <div style={{ background: "#7f1d1d", color: "#fca5a5", padding: 12, borderRadius: 6, marginBottom: 16 }}>{error}</div>}
        {success && <div style={{ background: "#15803d", color: "#86efac", padding: 12, borderRadius: 6, marginBottom: 16 }}>{success}</div>}
        {loading && <div style={{ background: "#1e3a8a", color: "#93c5fd", padding: 12, borderRadius: 6, marginBottom: 16 }}>Cargando...</div>}

        {/* SECCIÓN: Gestionar Permisos */}
        {activeSection === "permisos" && (
          <div>
            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              <h2 style={{ marginTop: 0, marginBottom: 16, color: "#e5e7eb" }}>Permisos de Trabajadores</h2>
              <p style={{ color: "#94a3b8", fontSize: 13 }}>
                Activa o desactiva permisos para cada trabajador usando los botones
              </p>
            </div>

            {workers.map((worker) => (
              <div key={worker.id} className="worker-item">
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: 0, color: "#e5e7eb" }}>{worker.nombre}</h3>
                  <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: 13 }}>{worker.email}</p>
                </div>

                <div style={{ marginTop: 12 }}>
                  <div className="permission-row">
                    <span style={{ fontWeight: 600, color: "#cbd5e1" }}>Agregar Turnos</span>
                    <button
                      className="btn-small"
                      onClick={() => togglePermiso(worker.id, "agregar_turnos")}
                      style={{
                        background: worker.permisos.agregar_turnos ? "#10b981" : "#475569",
                        color: worker.permisos.agregar_turnos ? "white" : "#cbd5e1",
                      }}
                    >
                      {worker.permisos.agregar_turnos ? "✓ Activo" : "Inactivo"}
                    </button>
                  </div>

                  <div className="permission-row">
                    <span style={{ fontWeight: 600, color: "#cbd5e1" }}>Ver Historial</span>
                    <button
                      className="btn-small"
                      onClick={() => togglePermiso(worker.id, "ver_historial")}
                      style={{
                        background: worker.permisos.ver_historial ? "#10b981" : "#475569",
                        color: worker.permisos.ver_historial ? "white" : "#cbd5e1",
                      }}
                    >
                      {worker.permisos.ver_historial ? "✓ Activo" : "Inactivo"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SECCIÓN: Módulos */}
        {activeSection === "modulos" && (
          <div>
            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              <h2 style={{ marginTop: 0, marginBottom: 16, color: "#e5e7eb" }}>Módulos</h2>
              <p style={{ color: "#94a3b8", fontSize: 13 }}>Lista de módulos del sistema. Activa/desactiva, elimina o agrega nuevos módulos.</p>

              <div style={{ marginTop: 12 }}>
                {modules.map((mod) => {
                  const assigned = workers.find(w => w.id === mod.assignedId);
                  return (
                    <div key={mod.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderBottom: '1px solid #1f2937' }}>
                      <div>
                        <strong style={{ color: '#e5e7eb' }}>{mod.name}</strong>
                        <div style={{ fontSize: 13, color: '#94a3b8' }}>{assigned ? `Asignado: ${assigned.nombre}` : 'Sin asignar'}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <button className="btn-small" onClick={() => toggleModuleActive(mod.id)} style={{ background: mod.active ? '#10b981' : '#475569', color: mod.active ? 'white' : '#cbd5e1' }}>
                          {mod.active ? 'Activo' : 'Inactivo'}
                        </button>
                        <button className="btn" onClick={() => removeModule(mod.id)} style={{ background: '#ef4444' }}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div style={{ marginTop: 12 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                      <label>Número de Módulo</label>
                      <input type="number" placeholder="Ej: 4" value={newModuleNumber} onChange={(e) => setNewModuleNumber(e.target.value)} min="1" />
                    </div>
                    <button className="btn" style={{ marginBottom: 0, color: "#ffffff", borderColor: "#ffffff" }} onClick={() => { if (newModuleNumber) addModule(`Módulo ${newModuleNumber}`); setNewModuleNumber(""); }}>+ Agregar</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECCIÓN: Asignar módulos */}
        {activeSection === "asignar_modulos" && (
          <div>
            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              <h2 style={{ marginTop: 0, marginBottom: 16, color: '#e5e7eb' }}>Asignar módulos</h2>
              <p style={{ color: '#94a3b8', fontSize: 13 }}>Asigna trabajadores a los módulos activos.</p>
            </div>

            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              {modules.filter(m => m.active).length === 0 && (
                <p style={{ color: '#94a3b8' }}>No hay módulos activos para asignar.</p>
              )}

              {modules.filter(m => m.active).map((mod) => (
                <div key={mod.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderBottom: '1px solid #1f2937' }}>
                  <div>
                    <strong style={{ color: '#e5e7eb' }}>{mod.name}</strong>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <select value={mod.assignedId ?? ''} onChange={(e) => assignWorkerToModule(mod.id, e.target.value)} style={{ padding: 8, borderRadius: 6, background: '#0b1220', color: '#e5e7eb', border: '1px solid #1f2937' }}>
                      <option value="">-- Sin asignar --</option>
                      {workers.map(w => (
                        <option key={w.id} value={w.id}>{w.nombre}</option>
                      ))}
                    </select>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>{mod.assignedId ? (workers.find(w => w.id === mod.assignedId)?.nombre || '') : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECCIÓN: Ver Trabajadores */}
        {activeSection === "trabajadores" && (
          <div>
            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              <h2 style={{ marginTop: 0, marginBottom: 16, color: "#e5e7eb" }}>Trabajadores Registrados</h2>
              <p style={{ color: "#94a3b8", fontSize: 13 }}>Total: <strong>{workers.length}</strong> trabajadores</p>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                <button className="action-btn action-btn-primary" onClick={() => setShowAddModal(true)}>Agregar Trabajador</button>
                <button className="action-btn action-btn-outline" onClick={() => setShowDeleteManyModal(true)}>Eliminar trabajador(s)</button>
              </div>
            </div>

            <div className="workers-container">
              {workers.map((worker) => (
              <div key={worker.id} className="worker-item">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h3 style={{ margin: 0, color: "#e5e7eb" }}>{worker.nombre} {worker.apellido}</h3>
                    <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: 13 }}>{worker.email} • {worker.telefono}</p>
                    <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: 13 }}>{worker.tipoDoc}: {worker.documento}</p>
                    <div style={{ marginTop: 8, fontSize: 13 }}>
                      <span style={{ display: "inline-block", background: "#1e3a5f", color: "#7dd3fc", padding: "2px 8px", borderRadius: "4px", marginRight: 6 }}>
                        {Object.values(worker.permisos).filter(Boolean).length} permisos
                      </span>
                      {modules.find(m => m.assignedId === worker.id) && (
                        <span style={{ display: "inline-block", background: "#1b4d2e", color: "#86efac", padding: "2px 8px", borderRadius: "4px", marginLeft: 6 }}>
                          {modules.find(m => m.assignedId === worker.id).name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
                    <button className="action-btn" onClick={() => { setSelectedWorker(worker); setEditWorkerForm({ ...worker }); setShowEditPermisosModal(true); }}>Editar Permisos</button>
                    <button className="action-btn" onClick={() => { setSelectedWorker(worker); setEditWorkerForm({ ...worker }); setShowEditPerfilModal(true); }}>Editar perfil</button>
                    <button className="action-btn action-btn-danger" onClick={() => { setSelectedWorker(worker); setShowDeleteModal(true); }}>Eliminar Trabajador</button>
                  </div>
                </div>
              </div>
              ))}
            </div>

            {/* Modal: Agregar Trabajador */}
            {showAddModal && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }} onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}>
                <div style={{ width: "min(600px, 96%)", background: "#0f1724", color: "#e5e7eb", padding: 20, borderRadius: 10, maxHeight: "90vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <h3 style={{ margin: 0 }}>Agregar Trabajador</h3>
                    <button className="btn-ghost" onClick={() => setShowAddModal(false)}>✕</button>
                  </div>
                  <div className="form-group">
                    <label>Nombre *</label>
                    <input type="text" value={newWorkerForm.nombre} onChange={(e) => setNewWorkerForm({...newWorkerForm, nombre: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Apellido *</label>
                    <input type="text" value={newWorkerForm.apellido} onChange={(e) => setNewWorkerForm({...newWorkerForm, apellido: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Tipo de Documento *</label>
                    <select value={newWorkerForm.tipoDoc} onChange={(e) => setNewWorkerForm({...newWorkerForm, tipoDoc: e.target.value})}>
                      <option value="CC">CC (Cédula de Ciudadanía)</option>
                      <option value="TI">TI (Tarjeta de Identidad)</option>
                      <option value="PA">PA (Pasaporte)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Número de Documento *</label>
                    <input type="text" value={newWorkerForm.documento} onChange={(e) => setNewWorkerForm({...newWorkerForm, documento: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" value={newWorkerForm.email} onChange={(e) => setNewWorkerForm({...newWorkerForm, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Teléfono *</label>
                    <input type="tel" value={newWorkerForm.telefono} onChange={(e) => setNewWorkerForm({...newWorkerForm, telefono: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Afiliación de Salud</label>
                    <input type="text" value={newWorkerForm.afiliacion} onChange={(e) => setNewWorkerForm({...newWorkerForm, afiliacion: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Contraseña</label>
                    <input type="password" value={newWorkerForm.contrasena} onChange={(e) => setNewWorkerForm({...newWorkerForm, contrasena: e.target.value})} placeholder="Dejar vacío para generar una" />
                  </div>
                  <div className="form-group">
                    <label>Confirmar Contraseña</label>
                    <input type="password" value={newWorkerForm.confirmarContrasena} onChange={(e) => setNewWorkerForm({...newWorkerForm, confirmarContrasena: e.target.value})} placeholder="Repite la contraseña" />
                  </div>
                  <button className="action-btn action-btn-primary" style={{ width: "100%", marginTop: 12 }} onClick={async () => { 
                    // Validar que todos los campos requeridos estén completos
                    if (!newWorkerForm.nombre.trim() || !newWorkerForm.documento.trim() || !newWorkerForm.email.trim() || !newWorkerForm.telefono.trim()) {
                        setError("Los campos Nombre, Documento, Email y Teléfono son requeridos.");
                        return;
                    }
                    // Validar que el documento no exista
                    if (workers.some(w => w.documento === newWorkerForm.documento)) {
                      setError(`El documento ${newWorkerForm.documento} ya está registrado`);
                      return;
                    }
                    
                    try {
                      setLoading(true);
                      // Si el admin ingresó una contraseña, validar confirmación
                      let passwordToSend = null;
                      if (newWorkerForm.contrasena && newWorkerForm.contrasena.trim() !== "") {
                        if (newWorkerForm.contrasena !== newWorkerForm.confirmarContrasena) {
                          setError("Las contraseñas no coinciden");
                          setLoading(false);
                          return;
                        }
                        passwordToSend = newWorkerForm.contrasena;
                      } else {
                        // Generar contraseña temporal si no se provee
                        passwordToSend = Math.random().toString(36).slice(-8) + "A1!";
                      }

                      // CRÍTICO: Asegurarse de que passwordToSend no sea null
                      if (!passwordToSend) {
                          setError("Error interno: No se pudo generar una contraseña.");
                          setLoading(false);
                          return;
                      }

                      await createUsuario({
                        nombre: newWorkerForm.nombre,
                        apellido: newWorkerForm.apellido || null,
                        documento: newWorkerForm.documento,
                        email: newWorkerForm.email,
                        password: passwordToSend,
                        telefono: newWorkerForm.telefono,
                        afiliacion: newWorkerForm.afiliacion || null,
                        rol_id: 2 // Por defecto: trabajador
                      });

                      setSuccess(passwordToSend ? `Trabajador agregado exitosamente. Contraseña: ${passwordToSend}` : "Trabajador agregado exitosamente.");
                      setShowAddModal(false); 
                      setNewWorkerForm({ nombre: "", apellido: "", tipoDoc: "CC", documento: "", email: "", telefono: "", afiliacion: "", contrasena: "", confirmarContrasena: "" }); 
                      loadWorkers(); // Recargar lista
                    } catch (err) {
                      setError(`Error: ${err.message}`);
                    } finally {
                      setLoading(false);
                    }
                  }}>
                    Guardar Trabajador
                  </button>
                </div>
              </div>
            )}

            {showDeleteManyModal && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }} onClick={(e) => { if (e.target === e.currentTarget) setShowDeleteManyModal(false); }}>
                <div style={{ width: "min(600px, 96%)", background: "#0f1724", color: "#e5e7eb", padding: 20, borderRadius: 10 }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <h3 style={{ margin: 0 }}>Eliminar trabajador(es)</h3>
                    <button className="btn-ghost" onClick={() => setShowDeleteManyModal(false)}>✕</button>
                  </div>
                  <p style={{ color: "#94a3b8" }}>Selecciona los trabajadores a eliminar</p>
                </div>
              </div>
            )}

            {showDeleteModal && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }} onClick={(e) => { if (e.target === e.currentTarget) setShowDeleteModal(false); }}>
                <div style={{ width: "min(480px, 94%)", background: "#0f1724", color: "#e5e7eb", padding: 20, borderRadius: 10 }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <h3 style={{ margin: 0 }}>Eliminar trabajador</h3>
                    <button className="btn-ghost" onClick={() => setShowDeleteModal(false)}>✕</button>
                  </div>
                  <p style={{ color: "#94a3b8" }}>¿Estás seguro de que deseas eliminar este trabajador?</p>
                  {selectedWorker && (
                    <p style={{ color: "#e5e7eb", marginTop: 12 }}><strong>{selectedWorker.nombre} {selectedWorker.apellido}</strong></p>
                  )}
                  <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                    <button className="action-btn action-btn-danger" style={{ flex: 1 }} onClick={async () => {
                      try {
                        setLoading(true);
                        await deleteUsuario(selectedWorker.id);
                        setSuccess("Trabajador eliminado exitosamente");
                        setShowDeleteModal(false);
                        loadWorkers();
                      } catch (err) {
                        setError(`Error: ${err.message}`);
                      } finally {
                        setLoading(false);
                      }
                    }}>Confirmar Eliminación</button>
                    <button className="action-btn" style={{ flex: 1 }} onClick={() => setShowDeleteModal(false)}>Cancelar</button>
                  </div>
                </div>
              </div>
            )}

            {showEditPerfilModal && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }} onClick={(e) => { if (e.target === e.currentTarget) setShowEditPerfilModal(false); }}>
                <div style={{ width: "min(600px, 96%)", background: "#0f1724", color: "#e5e7eb", padding: 20, borderRadius: 10, maxHeight: "90vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <h3 style={{ margin: 0 }}>Editar perfil</h3>
                    <button className="btn-ghost" onClick={() => setShowEditPerfilModal(false)}>✕</button>
                  </div>
                  {selectedWorker && (
                    <>
                      <div className="form-group">
                        <label>Nombre *</label>
                        <input type="text" value={editWorkerForm.nombre} onChange={(e) => setEditWorkerForm({...editWorkerForm, nombre: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label>Apellido *</label>
                        <input type="text" value={editWorkerForm.apellido} onChange={(e) => setEditWorkerForm({...editWorkerForm, apellido: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label>Tipo de Documento *</label>
                        <select value={editWorkerForm.tipoDoc} onChange={(e) => setEditWorkerForm({...editWorkerForm, tipoDoc: e.target.value})}>
                          <option value="CC">CC (Cédula de Ciudadanía)</option>
                          <option value="TI">TI (Tarjeta de Identidad)</option>
                          <option value="PA">PA (Pasaporte)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Número de Documento *</label>
                        <input type="text" value={editWorkerForm.documento} onChange={(e) => setEditWorkerForm({...editWorkerForm, documento: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label>Email *</label>
                        <input type="email" value={editWorkerForm.email} onChange={(e) => setEditWorkerForm({...editWorkerForm, email: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label>Teléfono *</label>
                        <input type="tel" value={editWorkerForm.telefono} onChange={(e) => setEditWorkerForm({...editWorkerForm, telefono: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label>Afiliación de Salud</label>
                        <input type="text" value={editWorkerForm.afiliacion} onChange={(e) => setEditWorkerForm({...editWorkerForm, afiliacion: e.target.value})} />
                      </div>
                      <button className="action-btn action-btn-primary" style={{ width: "100%", marginTop: 16 }} onClick={async () => { 
                        try {
                          setLoading(true);
                          await updateUsuario(selectedWorker.id, {
                            nombre: editWorkerForm.nombre,
                            apellido: editWorkerForm.apellido,
                            documento: editWorkerForm.documento,
                            email: editWorkerForm.email,
                            telefono: editWorkerForm.telefono,
                            afiliacion: editWorkerForm.afiliacion
                          });
                          setSuccess("Perfil actualizado exitosamente");
                          setShowEditPerfilModal(false); 
                          loadWorkers();
                        } catch (err) {
                          setError(`Error: ${err.message}`);
                        } finally {
                          setLoading(false);
                        }
                      }}>
                        Guardar Cambios
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {showEditPermisosModal && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }} onClick={(e) => { if (e.target === e.currentTarget) setShowEditPermisosModal(false); }}>
                <div style={{ width: "min(480px, 96%)", background: "#0f1724", color: "#e5e7eb", padding: 20, borderRadius: 10 }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <h3 style={{ margin: 0 }}>Editar permisos</h3>
                    <button className="btn-ghost" onClick={() => setShowEditPermisosModal(false)}>✕</button>
                  </div>
                  {selectedWorker && (
                    <>
                      <p style={{ color: "#cbd5e1", marginBottom: 16 }}>Trabajador: <strong>{selectedWorker.nombre} {selectedWorker.apellido}</strong></p>
                      <div className="permission-row">
                        <span style={{ fontWeight: 600, color: "#cbd5e1" }}>Agregar Turnos</span>
                        <button className="btn-small" onClick={() => setEditWorkerForm({...editWorkerForm, permisos: {...editWorkerForm.permisos, agregar_turnos: !editWorkerForm.permisos.agregar_turnos}})} style={{ background: editWorkerForm.permisos.agregar_turnos ? "#10b981" : "#475569", color: editWorkerForm.permisos.agregar_turnos ? "white" : "#cbd5e1" }}>
                          {editWorkerForm.permisos.agregar_turnos ? "✓ Activo" : "Inactivo"}
                        </button>
                      </div>
                      <div className="permission-row">
                        <span style={{ fontWeight: 600, color: "#cbd5e1" }}>Ver Historial</span>
                        <button className="btn-small" onClick={() => setEditWorkerForm({...editWorkerForm, permisos: {...editWorkerForm.permisos, ver_historial: !editWorkerForm.permisos.ver_historial}})} style={{ background: editWorkerForm.permisos.ver_historial ? "#10b981" : "#475569", color: editWorkerForm.permisos.ver_historial ? "white" : "#cbd5e1" }}>
                          {editWorkerForm.permisos.ver_historial ? "✓ Activo" : "Inactivo"}
                        </button>
                      </div>
                      <button className="action-btn action-btn-primary" style={{ width: "100%", marginTop: 16 }} onClick={() => { alert("Permisos actualizados"); setShowEditPermisosModal(false); }}>
                        Guardar Permisos
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECCIÓN: Ver Historial */}
        {activeSection === "historial" && (
          <div>
            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              <h2 style={{ marginTop: 0, marginBottom: 16 }}>Historial de Turnos</h2>
              <p style={{ color: "#6b7280", fontSize: 13 }}>Últimas acciones del sistema</p>
            </div>

            <div className="card" style={{ backgroundColor: "#0B1220"}}>
              <div style={{ color: "#6b7280", fontSize: 23, textAlign: "center", padding: "24px 0" }}>
                <p>El historial se sincronizará desde el servidor</p>
                <button className="btn" style={{ marginTop: 12, color: "#ffffff" }}>
                  ↻ Actualizar Historial
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
