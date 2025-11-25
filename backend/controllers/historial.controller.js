//const { Pool } = require("pg");
const db = require("../config/db");

// GET all historial entries
const getHistorial = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM historial_turnos ORDER BY fecha_llamado DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching historial:", error);
    res.status(500).json({ error: error.message });
  }
};

// GET historial for specific usuario
const getHistorialByUsuario = async (req, res) => {
  const { usuario_id } = req.params;
  try {
    const result = await db.query(
      "SELECT * FROM historial_turnos WHERE atendido_por = $1 ORDER BY fecha_llamado DESC",
      [usuario_id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching historial:", error);
    res.status(500).json({ error: error.message });
  }
};

// CREATE new historial entry
const createHistorial = async (req, res) => {
  const { atendido_por, accion, detalles } = req.body;

  if (!atentido_por || !accion) {
    return res.status(400).json({ error: "atendido_por and accion are required" });
  }

  try {
    const result = await db.query(
      "INSERT INTO historial_turnos (atendido_por, accion, detalles, fecha_llamado) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [atendido_por, accion, detalles || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating historial entry:", error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE historial entry
const deleteHistorial = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      "DELETE FROM historial_turnos WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Historial entry not found" });
    }

    res.json({ message: "Historial entry deleted successfully", historial: result.rows[0] });
  } catch (error) {
    console.error("Error deleting historial entry:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getHistorial,
  getHistorialByUsuario,
  createHistorial,
  deleteHistorial,
};
