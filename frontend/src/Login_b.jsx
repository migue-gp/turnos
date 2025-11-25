import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUsuario } from "./services/api";
import "./login.css";

export default function Login_b() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [forgotName, setForgotName] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUsuario(email, contrasena);
      
      // Guardar token e info del usuario en localStorage
      localStorage.setItem("authToken", "token-placeholder"); // En un futuro: response.token
      localStorage.setItem("usuario", JSON.stringify(response.usuario));

      // Redirigir según rol
      if (response.usuario.rol_id === 1) {
        navigate("/admin");
      } else if (response.usuario.rol_id === 2) {
        navigate("/trabajador-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    // Aquí podrías llamar a una API para iniciar el proceso de recuperación.
    alert(`Solicitud recibida:\nNombre: ${forgotName}\nCorreo: ${forgotEmail}`);
    setForgotName("");
    setForgotEmail("");
    setShowModal(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <button type="button" aria-label="Regresar" className="back-button" onClick={() => navigate(-1)}>←</button>
        <h1>Login</h1>
        {error && <div style={{ color: "#ef4444", marginBottom: 12, fontSize: 14 }}>{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Correo:</label>
            <input 
              className="form-input" 
              type="email" 
              placeholder="Tu correo" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Contraseña:</label>
            <input 
              className="form-input" 
              type="password" 
              placeholder="Tu contraseña" 
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="login-actions">
            <button type="submit" className="action-btn action-btn-primary" disabled={loading}>
              {loading ? "Cargando..." : "Entrar"}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <button type="button" onClick={() => setShowModal(true)} className="link-button">¿Olvidaste la contraseña?</button>
        </div>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>Recuperar contraseña</h2>
            <form onSubmit={handleForgotSubmit}>
              <div className="form-group">
                <label>Nombre:</label>
                <input className="form-input" value={forgotName} onChange={(e) => setForgotName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Correo:</label>
                <input className="form-input" type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} required />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Enviar</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
