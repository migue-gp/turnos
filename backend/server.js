const express = require("express");
const app = express();
const PORT = 3000;
const pool = require("./config/db");
const cors = require("cors");

// Middleware
app.use(express.json());
app.use(cors()); // Habilitar CORS para todas las rutas

// Importar rutas
const turnosRoutes = require("./routes/turnos.routes");
const usuariosRoutes = require("./routes/usuarios.routes");
const rolesRoutes = require("./routes/roles.routes");
const historialRoutes = require("./routes/historial.routes");

// Usar las rutas
app.use("/api", turnosRoutes);
app.use("/api", usuariosRoutes);
app.use("/api", rolesRoutes);
app.use("/api", historialRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
  res.send("Servidor backend funcionando 🚀");
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
