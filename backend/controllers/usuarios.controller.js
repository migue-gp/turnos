const { Pool } = require("pg");
const db = require("../config/db");

// GET all usuarios
const getUsuarios = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM usuarios ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching usuarios:", error);
    res.status(500).json({ error: error.message });
  }
};

// GET single usuario by ID
const getUsuarioById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query("SELECT * FROM usuarios WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// CREATE new usuario
const createUsuario = async (req, res) => {
 // 1. Extraer los campos necesarios (incluir telefono y usar 'password')
 const { nombre, apellido,  email, documento, telefono, rol_id, password, afiliacion } = req.body; 

 // 2. Validation: Solo validar los campos obligatorios que el usuario introduce
 // Nota: Asumo que rol_id lo envías desde el frontend. 
 if (!nombre || !email || !documento || !telefono || !password || !rol_id ) {
  return res.status(400).json({ error: "Missing required fields: nombre, email, documento, telefono, password, rol_id" });
 }

 try {
   // Check if email or documento already exist (Esto está OK)
   const checkResult = await db.query(
     "SELECT * FROM usuarios WHERE email = $1 OR documento = $2",
     [email, documento]
   );
   
   if (checkResult.rows.length > 0) {
     return res.status(409).json({ error: "Email or documento already exists" });
   }

    // 3. Insert new usuario: Quitamos modulo_asignado. Incluimos telefono.
    // Usaremos un valor NULL explícito si la columna modulo_asignado existe en la DB
    // y no es obligatoria, para evitar problemas, aunque no lo necesitemos.
    // Si la columna modulo_asignado NO EXISTE en tu DB, debemos quitarla de aquí.
    
    // **ASUMIENDO que modulo_asignado NO EXISTE en tu tabla:**
    const result = await db.query(
      "INSERT INTO usuarios (nombre, apellido, email, documento, telefono, password, rol_id, afiliacion) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
      [nombre, apellido || null, email, documento, telefono, password, rol_id, afiliacion || null]
    );

    // **Si modulo_asignado EXISTE, y permite NULL, usa este SQL:**
    /*
    const result = await db.query(
      "INSERT INTO usuarios (nombre, email, documento, telefono, password, rol_id, modulo_asignado) VALUES ($1, $2, $3, $4, $5, $6, NULL) RETURNING *",
      [nombre, email, documento, telefono, password, rol_id]
    );
    */

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// UPDATE usuario
const updateUsuario = async (req, res) => {
  const { id } = req.params;
  // Incluir telefono y quitar modulo_asignado del destructuring
  const { nombre, apellido,  email, documento, telefono, password, rol_id, afiliacion } = req.body; 

  try {
    // ... (El chequeo de email/documento está OK)

    // Si modulo_asignado NO EXISTE en tu DB:
    const result = await db.query(
         "UPDATE usuarios SET nombre = COALESCE($1, nombre), apellido = COALESCE($2, apellido), email = COALESCE($3, email), documento = COALESCE($4, documento), telefono = COALESCE($5, telefono), password = COALESCE($6, password), rol_id = COALESCE($7, rol_id), afiliacion = COALESCE($8, afiliacion) WHERE id = $9 RETURNING *",
         [nombre, apellido, email, documento, telefono, password, rol_id, afiliacion, id]
    );
    
    // Si modulo_asignado EXISTE, se debería actualizar por separado, pero si lo quitaste del body, solo actualiza los demás.

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE usuario
const deleteUsuario = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query("DELETE FROM usuarios WHERE id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario not found" });
    }

    res.json({ message: "Usuario deleted successfully", usuario: result.rows[0] });
  } catch (error) {
    console.error("Error deleting usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Simple login (placeholder - no JWT yet)
const loginUsuario = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  try {
    const result = await db.query(
      "SELECT id, nombre, email, rol_id, modulo_asignado FROM usuarios WHERE email = $1 AND password = $2",
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({ message: "Login successful", usuario: result.rows[0] });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  loginUsuario,
};
