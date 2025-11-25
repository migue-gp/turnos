const express = require("express");
const router = express.Router();
const {
  getHistorial,
  getHistorialByUsuario,
  createHistorial,
  deleteHistorial,
} = require("../controllers/historial.controller");

// GET historial for specific usuario (DEBE IR ANTES de DELETE)
router.get("/historial/usuario/:usuario_id", getHistorialByUsuario);

// GET all historial
router.get("/historial", getHistorial);

// CREATE new historial entry
router.post("/historial", createHistorial);

// DELETE historial entry
router.delete("/historial/:id", deleteHistorial);

module.exports = router;
