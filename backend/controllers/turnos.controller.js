const pool = require("../config/db");

const getTurnos = async (req, res) => {
    try{
        const result = await pool.query("SELECT * FROM turnos ORDER BY id ASC");
        res.json(result.rows);
    } catch (error) {
        console.error("Error al obtener los turnos:", error);
        res.status(500).json({ error: error.message });
    }
}

const createTurno = async (req, res) => {
    // Los datos del nuevo turno vienen en el cuerpo (body) de la petición
    const { id_usuario, fecha_hora_inicio, id_servicio, id_modulo, numero, cliente } = req.body;
    
    try {
        // Intentar insertar con los campos disponibles
        const query = `
            INSERT INTO turnos (id_usuario, fecha_hora_inicio, id_servicio, id_modulo) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *;
        `;
        const values = [id_usuario || null, fecha_hora_inicio || new Date(), id_servicio || null, id_modulo || null];
        
        const result = await pool.query(query, values);
        
        // Responde con el objeto del turno que se acaba de crear
        res.status(201).json(result.rows[0]); 
        
    } catch (error) {
        console.error("Error al crear el turno:", error);
        res.status(400).json({ error: error.message });
    }
};

module.exports = { 
    getTurnos,
    createTurno
};