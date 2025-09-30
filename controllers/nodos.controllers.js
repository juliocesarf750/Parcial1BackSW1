 // Asegúrate de tener configurado tu pool de conexiones a PostgreSQL

import { pool } from "../db.js";

// Obtener todos los nodos
export const getNodos = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM nodos');
    res.status(200).json(result.rows);
  } catch (e) {
    console.error('Error al obtener los nodos:', e);
    res.status(500).json({ error: 'Error al obtener los nodos', detalles: e.toString() });
  }
};


// Obtener todas las clases (nodos) de un proyecto por ID de proyecto
export const getNodosPorProyecto = async (req, res) => {
  try {
    const { proyecto_id } = req.params; // Extraer el ID del proyecto de los parámetros de la ruta
    const result = await pool.query('SELECT * FROM nodos WHERE proyecto_id = $1', [proyecto_id]);
    res.status(200).json(result.rows);
  } catch (e) {
    console.error('Error al obtener las clases del proyecto:', e);
    res.status(500).json({ error: 'Error al obtener las clases del proyecto', detalles: e.toString() });
  }
};


// Obtener un nodo por ID
export const getNodo = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM nodos WHERE key = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Nodo no encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (e) {
    console.error('Error al obtener el nodo:', e);
    res.status(500).json({ error: 'Error al obtener el nodo', detalles: e.toString() });
  }
};

// Crear un nuevo nodo
export const createNodo = async (req, res) => {
  try {
    // Extraer los datos del cuerpo de la petición
    const { key, text, loc, attributes, methods, typeclass, proyecto_id, category, padres } = req.body;

    // Consulta SQL para insertar el nodo en la base de datos
    const queryText = `
      INSERT INTO nodos (key, text, loc, attributes, methods, typeclass, proyecto_id, category, padres)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;
    
    // Valores que se pasarán a la consulta
    const values = [key, text, loc, attributes, methods, typeclass, proyecto_id, category, padres];

    // Ejecutar la consulta
    await pool.query(queryText, values);

    // Responder con el nodo recién creado
    res.status(201).json({ key, text, loc, attributes, methods, typeclass, proyecto_id, category, padres });
  } catch (e) {
    console.error('Error al crear el nodo:', e);
    res.status(500).json({ error: 'Error al crear el nodo', detalles: e.toString() });
  }
};



// Actualizar un nodo por ID
export const updateNodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, loc, attributes, methods, typeclass, proyecto_id } = req.body;

    const queryText = `
      UPDATE nodos
      SET text = $1, loc = $2, attributes = $3, methods = $4, typeclass = $5, proyecto_id = $6
      WHERE key = $7
    `;
    const values = [text, loc, attributes, methods, typeclass, proyecto_id, id];

    await pool.query(queryText, values);

    res.status(200).json({ msg: 'Nodo actualizado exitosamente' });
  } catch (e) {
    console.error('Error al actualizar el nodo:', e);
    res.status(500).json({ error: 'Error al actualizar el nodo', detalles: e.toString() });
  }
};

// Eliminar un nodo por ID
export const deleteNodo = async (req, res) => {
  try {
    const { id } = req.params;

    const queryText = 'DELETE FROM nodos WHERE key = $1';
    await pool.query(queryText, [id]);

    res.status(200).json({ msg: 'Nodo eliminado exitosamente' });
  } catch (e) {
    console.error('Error al eliminar el nodo:', e);
    res.status(500).json({ error: 'Error al eliminar el nodo', detalles: e.toString() });
  }
};
