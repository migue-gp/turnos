const express = require("express");
const router = express.Router();
const { getTurnos, createTurno } = require("../controllers/turnos.controller");

router.get("/turnos", getTurnos);
router.post("/turnos", createTurno);

module.exports = router;