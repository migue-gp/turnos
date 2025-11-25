const express = require("express");
const router = express.Router();
const {
  getUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  loginUsuario,
} = require("../controllers/usuarios.controller");

// GET all usuarios
router.get("/usuarios", getUsuarios);

// GET single usuario
router.get("/usuarios/:id", getUsuarioById);

// CREATE new usuario
router.post("/usuarios", createUsuario);

// UPDATE usuario
router.put("/usuarios/:id", updateUsuario);

// DELETE usuario
router.delete("/usuarios/:id", deleteUsuario);

// LOGIN - Ruta separada
router.post("/usuarios/auth/login", loginUsuario);

module.exports = router;
