const { Pool } = require("pg");
const db = require("../config/db");

// GET all roles
const getRoles = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM roles ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching roles:", error);
    res.status(500).json({ error: error.message });
  }
};

// GET single role
const getRoleById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query("SELECT * FROM roles WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Role not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching role:", error);
    res.status(500).json({ error: error.message });
  }
};

// CREATE new role
const createRole = async (req, res) => {
  const { nombre, descripcion } = req.body;

  if (!nombre) {
    return res.status(400).json({ error: "Role name is required" });
  }

  try {
    const result = await db.query(
      "INSERT INTO roles (nombre, descripcion) VALUES ($1, $2) RETURNING *",
      [nombre, descripcion || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating role:", error);
    res.status(500).json({ error: error.message });
  }
};

// UPDATE role
const updateRole = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;

  try {
    const result = await db.query(
      "UPDATE roles SET nombre = COALESCE($1, nombre), descripcion = COALESCE($2, descripcion) WHERE id = $3 RETURNING *",
      [nombre, descripcion, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Role not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating role:", error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE role
const deleteRole = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query("DELETE FROM roles WHERE id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Role not found" });
    }

    res.json({ message: "Role deleted successfully", role: result.rows[0] });
  } catch (error) {
    console.error("Error deleting role:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};
