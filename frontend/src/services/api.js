// API Service - Centralized API calls for frontend
const API_BASE_URL = "http://localhost:3000/api";

// Helper function for fetch with error handling
const fetchAPI = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  // Add auth token if exists
  const token = localStorage.getItem("authToken");
  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Fetch error: ${error.message}`);
    throw error;
  }
};

// ============ TURNOS ============
export const getTurnos = () => fetchAPI("/turnos");

export const createTurno = (turnoData) =>
  fetchAPI("/turnos", {
    method: "POST",
    body: JSON.stringify(turnoData),
  });

// ============ USUARIOS ============
export const getUsuarios = () => fetchAPI("/usuarios");

export const getUsuarioById = (id) => fetchAPI(`/usuarios/${id}`);

export const createUsuario = (usuarioData) =>
  fetchAPI("/usuarios", {
    method: "POST",
    body: JSON.stringify(usuarioData),
  });

export const updateUsuario = (id, usuarioData) =>
  fetchAPI(`/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(usuarioData),
  });

export const deleteUsuario = (id) =>
  fetchAPI(`/usuarios/${id}`, {
    method: "DELETE",
  });

// ============ AUTH ============
export const loginUsuario = (email, contrasena) =>
  fetchAPI("/usuarios/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, contrasena }),
  });

// ============ ROLES ============
export const getRoles = () => fetchAPI("/roles");

export const getRoleById = (id) => fetchAPI(`/roles/${id}`);

export const createRole = (roleData) =>
  fetchAPI("/roles", {
    method: "POST",
    body: JSON.stringify(roleData),
  });

export const updateRole = (id, roleData) =>
  fetchAPI(`/roles/${id}`, {
    method: "PUT",
    body: JSON.stringify(roleData),
  });

export const deleteRole = (id) =>
  fetchAPI(`/roles/${id}`, {
    method: "DELETE",
  });

// ============ HISTORIAL ============
export const getHistorial = () => fetchAPI("/historial");

export const getHistorialByUsuario = (usuarioId) =>
  fetchAPI(`/historial/usuario/${usuarioId}`);

export const createHistorial = (historialData) =>
  fetchAPI("/historial", {
    method: "POST",
    body: JSON.stringify(historialData),
  });

export const deleteHistorial = (id) =>
  fetchAPI(`/historial/${id}`, {
    method: "DELETE",
  });
