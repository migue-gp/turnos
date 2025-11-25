const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  user: "postgres",  // Cambiar a tu usuario si es diferente (ej: miguel)
  password: "admin123",
  database: "turnos_app",
  port: 5432,
  options: "-c search_path=public"
});

pool.on("error", (err) => {
  console.error("Error en pool de conexión:", err);
});

module.exports = pool;
