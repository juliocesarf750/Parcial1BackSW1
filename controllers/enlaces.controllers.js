import { pool } from "../db.js";

// Obtener todos los enlaces
export const getEnlaces = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM enlaces');
    res.status(200).json(result.rows);
  } catch (e) {
    console.error('Error al obtener los enlaces:', e);
    res.status(500).json({ error: 'Error al obtener los enlaces', detalles: e.toString() });
  }
};

// Obtener todos los enlaces de un proyecto por ID de proyecto
export const getEnlacesPorProyecto = async (req, res) => {
  try {
    const { proyecto_id } = req.params; // Extraer el ID del proyecto de los parámetros de la ruta
    const result = await pool.query(
      `SELECT id, 
              from_node AS "from", 
              to_node AS "to", 
              startlabel AS "startLabel", 
              endlabel AS "endLabel", 
              centerlabel AS "centerLabel", 
              relationshiptype AS "relationshipType", 
              COALESCE(labelkeys, '{}') AS "labelKeys",  -- Devolver una lista vacía si es null
              COALESCE(category, '') AS "category",      -- Devolver una cadena vacía si es null
              proyecto_id 
       FROM enlaces 
       WHERE proyecto_id = $1`, 
      [proyecto_id]
    );

    res.status(200).json(result.rows);
  } catch (e) {
    console.error('Error al obtener los enlaces del proyecto:', e);
    res.status(500).json({ error: 'Error al obtener los enlaces del proyecto', detalles: e.toString() });
  }
};






// Obtener un enlace por ID
export const getEnlace = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM enlaces WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Enlace no encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (e) {
    console.error('Error al obtener el enlace:', e);
    res.status(500).json({ error: 'Error al obtener el enlace', detalles: e.toString() });
  }
};

// Crear un nuevo enlace
export const createEnlace = async (req, res) => {
  try {
    const { from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, proyecto_id } = req.body;

    const queryText = `
      INSERT INTO enlaces (from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, proyecto_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
    `;
    const values = [from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, proyecto_id];

    const result = await pool.query(queryText, values);
    const id = result.rows[0].id;

    res.status(201).json({ id, from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, proyecto_id });
  } catch (e) {
    console.error('Error al crear el enlace:', e);
    res.status(500).json({ error: 'Error al crear el enlace', detalles: e.toString() });
  }
};

// Actualizar un enlace por ID
export const updateEnlace = async (req, res) => {
  try {
    const { id } = req.params;
    const { from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, proyecto_id } = req.body;

    const queryText = `
      UPDATE enlaces
      SET from_node = $1, to_node = $2, startLabel = $3, endLabel = $4, centerLabel = $5, relationshipType = $6, proyecto_id = $7
      WHERE id = $8
    `;
    const values = [from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, proyecto_id, id];

    await pool.query(queryText, values);

    res.status(200).json({ msg: 'Enlace actualizado exitosamente' });
  } catch (e) {
    console.error('Error al actualizar el enlace:', e);
    res.status(500).json({ error: 'Error al actualizar el enlace', detalles: e.toString() });
  }
};

// Eliminar un enlace por ID
export const deleteEnlace = async (req, res) => {
  try {
    const { id } = req.params;

    const queryText = 'DELETE FROM enlaces WHERE id = $1';
    await pool.query(queryText, [id]);

    res.status(200).json({ msg: 'Enlace eliminado exitosamente' });
  } catch (e) {
    console.error('Error al eliminar el enlace:', e);
    res.status(500).json({ error: 'Error al eliminar el enlace', detalles: e.toString() });
  }
};
