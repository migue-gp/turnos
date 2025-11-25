// Script de prueba para diagnóstico de BD
const pool = require("./config/db");

async function testConnection() {
  try {
    console.log("🔄 Probando conexión a BD...");
    const result = await pool.query("SELECT NOW()");
    console.log("✅ Conexión exitosa:", result.rows[0]);

    console.log("\n🔄 Verificando tablas...");
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log("📊 Tablas encontradas:");
    tables.rows.forEach(t => console.log(`  - ${t.table_name}`));

    console.log("\n🔄 Verificando estructura de 'usuarios'...");
    const usuariosStruct = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'usuarios'
    `);
    console.log("📋 Columnas en 'usuarios':");
    usuariosStruct.rows.forEach(c => console.log(`  - ${c.column_name}: ${c.data_type}`));

    console.log("\n🔄 Verificando estructura de 'turnos'...");
    const turnosStruct = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'turnos'
    `);
    console.log("📋 Columnas en 'turnos':");
    turnosStruct.rows.forEach(c => console.log(`  - ${c.column_name}: ${c.data_type}`));

    console.log("\n🔄 Verificando estructura de 'historial_turnos'...");
    const historialStruct = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'historial_turnos'
    `);
    console.log("📋 Columnas en 'historial_turnos':");
    historialStruct.rows.forEach(c => console.log(`  - ${c.column_name}: ${c.data_type}`));

    console.log("\n🔄 Conteo de registros...");
    const counts = await pool.query(`
      SELECT 'usuarios' as tabla, COUNT(*) as cantidad FROM usuarios
      UNION ALL
      SELECT 'turnos', COUNT(*) FROM turnos
      UNION ALL
      SELECT 'historial_turnos', COUNT(*) FROM historial_turnos
      UNION ALL
      SELECT 'roles', COUNT(*) FROM roles
    `);
    console.log("📈 Registros por tabla:");
    counts.rows.forEach(r => console.log(`  - ${r.tabla}: ${r.cantidad}`));

    console.log("\n✅ Diagnóstico completado");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error(error);
    process.exit(1);
  }
}

testConnection();
