const express = require("express");
const router = express.Router();
const {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} = require("../controllers/roles.controller");

// GET all roles
router.get("/roles", getRoles);

// GET single role
router.get("/roles/:id", getRoleById);

// CREATE new role
router.post("/roles", createRole);

// UPDATE role
router.put("/roles/:id", updateRole);

// DELETE role
router.delete("/roles/:id", deleteRole);

module.exports = router;
