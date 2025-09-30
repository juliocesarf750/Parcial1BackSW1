// compartirProyectosController.js

import { pool } from "../db.js";


export const getAllCompartirProyectos = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM compartir_proyectos');
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCompartirProyectoById = async (req, res) => {
  const { usuario_id, proyecto_id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM compartir_proyectos WHERE usuario_id = $1 AND proyecto_id = $2', [usuario_id, proyecto_id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No se encontró el proyecto compartido' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getUsuarioPermisoEscritura = async (req, res) => {
  const { usuario_id, proyecto_id } = req.params;

  try {
    // Realiza la consulta para obtener el nombre, apellido y permiso de escritura
    const result = await pool.query(`
      SELECT u.nombre, u.apellido, cp.escritura
      FROM compartir_proyectos cp
      JOIN usuarios u ON cp.usuario_id = u.id
      WHERE cp.usuario_id = $1 AND cp.proyecto_id = $2
    `, [usuario_id, proyecto_id]);

    if (result.rows.length === 0) {
      return res.status(200).json({ error: 'No se encontraron resultados para el proyecto y usuario proporcionados' });
    }

    // Devuelve el resultado en formato JSON
    const { nombre, apellido, escritura } = result.rows[0];
    res.status(200).json({ nombre, apellido, escritura });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};




export const getUsuariosByProyectoId = async (req, res) => {
  const { proyecto_id } = req.params;  // Recibe el id del proyecto como parámetro

  try {
    const result = await pool.query(`
      SELECT u.id, u.nombre, u.apellido, cp.escritura
      FROM compartir_proyectos cp
      JOIN usuarios u ON cp.usuario_id = u.id
      WHERE cp.proyecto_id = $1
    `, [proyecto_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No se encontraron usuarios compartiendo este proyecto' });
    }

    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// compartirProyectosController.js
export const getProyectosCompartidosByUsuarioId = async (req, res) => {
    const { usuario_id } = req.params;
  
    try {
      const result = await pool.query(`
        SELECT 
          cp.usuario_id, 
          cp.proyecto_id, 
          cp.escritura, 
          p.nombre AS proyecto_nombre, 
          p.descripcion AS proyecto_descripcion, 
          u.nombre AS dueño_nombre, 
          u.apellido AS dueño_apellido
        FROM compartir_proyectos cp
        JOIN proyectos p ON cp.proyecto_id = p.id
        JOIN usuarios u ON p.usuario_id = u.id
        WHERE cp.usuario_id = $1
      `, [usuario_id]);
  
     
  
      res.status(200).json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
  


// compartirProyectosController.js
export const getProjectsSharedByMe = async (req, res) => {
    const { usuario_id } = req.params;

    try {
        const result = await pool.query(`
            SELECT 
                p.id AS proyecto_id, 
                cp.escritura, 
                p.nombre AS proyecto_nombre, 
                p.descripcion AS proyecto_descripcion, 
                u.nombre AS dueño_nombre, 
                u.apellido AS dueño_apellido,
                ARRAY_AGG(DISTINCT CONCAT(u2.nombre, ' ', u2.apellido)) AS usuarios_compartidos
            FROM proyectos p
            JOIN compartir_proyectos cp ON p.id = cp.proyecto_id
            JOIN usuarios u ON p.usuario_id = u.id
            JOIN compartir_proyectos cp2 ON cp2.proyecto_id = p.id
            JOIN usuarios u2 ON cp2.usuario_id = u2.id
            WHERE p.usuario_id = $1  -- Aquí filtramos por el dueño del proyecto
            GROUP BY p.id, cp.escritura, u.nombre, u.apellido
        `, [usuario_id]);

        

        // Formatear los resultados
        const formattedResult = result.rows.map(row => ({
            proyecto_id: row.proyecto_id,
            escritura: row.escritura,
            proyecto_nombre: row.proyecto_nombre,
            proyecto_descripcion: row.proyecto_descripcion,
            dueño_nombre: row.dueño_nombre,
            dueño_apellido: row.dueño_apellido,
            usuarios_compartidos: row.usuarios_compartidos
        }));

        res.status(200).json(formattedResult);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
  
  
export const createCompartirProyectoUsuarioId = async (req, res) => {
  const { usuario_id, proyecto_id, escritura } = req.body;

  try {
    // Inserta el nuevo registro en compartir_proyectos
    const insertResult = await pool.query(
      'INSERT INTO compartir_proyectos (usuario_id, proyecto_id, escritura) VALUES ($1, $2, $3) RETURNING *',
      [usuario_id, proyecto_id, escritura]
    );

    const nuevoRegistro = insertResult.rows[0];

    // Realiza la consulta para obtener los detalles del proyecto compartido
    const projectDetails = await pool.query(`
      SELECT 
        cp.usuario_id, 
        cp.proyecto_id, 
        cp.escritura, 
        p.nombre AS proyecto_nombre, 
        p.descripcion AS proyecto_descripcion, 
        u.nombre AS dueño_nombre, 
        u.apellido AS dueño_apellido,
        ARRAY_AGG(CONCAT(u2.nombre, ' ', u2.apellido)) AS usuarios_compartidos
      FROM compartir_proyectos cp
      JOIN proyectos p ON cp.proyecto_id = p.id
      JOIN usuarios u ON p.usuario_id = u.id
      JOIN compartir_proyectos cp2 ON cp2.proyecto_id = p.id
      JOIN usuarios u2 ON cp2.usuario_id = u2.id
      WHERE cp.proyecto_id = $1
      GROUP BY cp.usuario_id, cp.proyecto_id, cp.escritura, p.nombre, p.descripcion, u.nombre, u.apellido
    `, [proyecto_id]);

    // Devuelve el resultado de la consulta
    res.status(201).json({
      usuario_id: nuevoRegistro.usuario_id,
      proyecto_id: nuevoRegistro.proyecto_id,
      escritura: nuevoRegistro.escritura,
      proyecto_nombre: projectDetails.rows[0].proyecto_nombre,
      proyecto_descripcion: projectDetails.rows[0].proyecto_descripcion,
      dueño_nombre: projectDetails.rows[0].dueño_nombre,
      dueño_apellido: projectDetails.rows[0].dueño_apellido,
      usuarios_compartidos: projectDetails.rows[0].usuarios_compartidos
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
  


export const createCompartirProyecto = async (req, res) => {
  const { email, proyecto_id, escritura } = req.body;

  try {
    // Verifica si el usuario con el email existe y obtiene su usuario_id
    const userResult = await pool.query('SELECT id FROM usuarios WHERE email = $1', [email]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado con ese email' });
    }

    const usuario_id = userResult.rows[0].id;

    // Inserta el nuevo registro en compartir_proyectos
    const insertResult = await pool.query(
      'INSERT INTO compartir_proyectos (usuario_id, proyecto_id, escritura) VALUES ($1, $2, $3) RETURNING *',
      [usuario_id, proyecto_id, escritura]
    );

    const nuevoRegistro = insertResult.rows[0];

    // Realiza la consulta para obtener los detalles del proyecto compartido
    const projectDetails = await pool.query(`
      SELECT 
        cp.usuario_id, 
        cp.proyecto_id, 
        cp.escritura, 
        p.nombre AS proyecto_nombre, 
        p.descripcion AS proyecto_descripcion, 
        u.nombre AS dueño_nombre, 
        u.apellido AS dueño_apellido,
        ARRAY_AGG(CONCAT(u2.nombre, ' ', u2.apellido)) AS usuarios_compartidos
      FROM compartir_proyectos cp
      JOIN proyectos p ON cp.proyecto_id = p.id
      JOIN usuarios u ON p.usuario_id = u.id
      JOIN compartir_proyectos cp2 ON cp2.proyecto_id = p.id
      JOIN usuarios u2 ON cp2.usuario_id = u2.id
      WHERE cp.proyecto_id = $1
      GROUP BY cp.usuario_id, cp.proyecto_id, cp.escritura, p.nombre, p.descripcion, u.nombre, u.apellido
    `, [proyecto_id]);

    // Devuelve el resultado de la consulta
    res.status(201).json({
      usuario_id: nuevoRegistro.usuario_id,
      proyecto_id: nuevoRegistro.proyecto_id,
      escritura: nuevoRegistro.escritura,
      proyecto_nombre: projectDetails.rows[0].proyecto_nombre,
      proyecto_descripcion: projectDetails.rows[0].proyecto_descripcion,
      dueño_nombre: projectDetails.rows[0].dueño_nombre,
      dueño_apellido: projectDetails.rows[0].dueño_apellido,
      usuarios_compartidos: projectDetails.rows[0].usuarios_compartidos
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


  

export const updateCompartirProyecto = async (req, res) => {
  const { usuario_id, proyecto_id } = req.params;
  const { escritura } = req.body;
  try {
    const result = await pool.query(
      'UPDATE compartir_proyectos SET escritura = $1 WHERE usuario_id = $2 AND proyecto_id = $3 RETURNING *',
      [escritura, usuario_id, proyecto_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No se encontró el proyecto compartido' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteCompartirProyecto = async (req, res) => {
  const { usuario_id, proyecto_id } = req.params;
  try {
    await pool.query('DELETE FROM compartir_proyectos WHERE usuario_id = $1 AND proyecto_id = $2 RETURNING *', [usuario_id, proyecto_id]);
    res.status(200).json({ message: 'Proyecto compartido eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
