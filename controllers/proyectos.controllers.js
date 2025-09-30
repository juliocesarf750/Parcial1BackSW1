import { pool } from "../db.js";


// Obtener todos los proyectos
export const getProyectos = async (req, res) => {
    try {
        const proyectos = await pool.query('SELECT * FROM proyectos');
        res.status(200).json(proyectos.rows);
    } catch (e) {
        console.error('Error al obtener los proyectos:', e);
        res.status(500).json({ error: 'Error al obtener los proyectos', detalles: e.toString() });
    }
}

// Obtener todos los proyectos de un usuario
export const getProyectosPorUsuario = async (req, res) => {
    try {
        const { id } = req.params; // Obtener el id del usuario desde los parámetros de la URL
        
        // Consulta para obtener los proyectos del usuario que no están compartidos
        const proyectos = await pool.query(
            `
            SELECT p.*
            FROM proyectos p
            LEFT JOIN compartir_proyectos cp ON p.id = cp.proyecto_id
            WHERE p.usuario_id = $1 AND cp.proyecto_id IS NULL
            `,
            [id]
        );
        
        res.status(200).json(proyectos.rows);
    } catch (e) {
        console.error('Error al obtener los proyectos del usuario:', e);
        res.status(500).json({ error: 'Error al obtener los proyectos del usuario', detalles: e.toString() });
    }
}



// Obtener un proyecto por ID
export const getProyecto = async (req, res) => {
    try {
        const proyecto = await pool.query('SELECT * FROM proyectos WHERE id = $1', [req.params.id]);
        if (proyecto.rows.length === 0) {
            return res.status(404).json({ error: 'Proyecto no encontrado' });
        }
        res.status(200).json(proyecto.rows[0]);
    } catch (e) {
        console.error('Error al obtener el proyecto:', e);
        res.status(500).json({ error: 'Error al obtener el proyecto', detalles: e.toString() });
    }
}

// Crear un nuevo proyecto
export const createProyecto = async (req, res) => {
    try {
        const { nombre, descripcion, usuario_id, permisosenlace = 'ninguno' } = req.body; // Se establece un valor por defecto para permisosenlace

        // Modificar la consulta SQL para incluir permisosenlace
        const queryText = 'INSERT INTO proyectos (nombre, descripcion, usuario_id, permisosenlace) VALUES ($1, $2, $3, $4) RETURNING id';
        const result = await pool.query(queryText, [nombre, descripcion, usuario_id, permisosenlace]);
        
        const id = result.rows[0].id;

        // Enviar la respuesta incluyendo el nuevo atributo permisosenlace
        res.status(200).json({ id, nombre, descripcion, usuario_id, permisosenlace });
    } catch (e) {
        console.error('Error al crear el proyecto:', e);
        res.status(500).json({ error: 'Error al crear el proyecto', detalles: e.toString() });
    }
}


export const updateProyecto = async (req, res) => {
    try {
        const { nombre, descripcion, permisosenlace } = req.body;

        // Creamos una lista para los campos que se van a actualizar dinámicamente
        const fieldsToUpdate = [];
        const values = [];
        let index = 1;  // Índice para los placeholders ($1, $2, etc.)

        // Validamos y añadimos solo los campos que no están vacíos
        if (nombre) {
            fieldsToUpdate.push(`nombre = $${index}`);
            values.push(nombre);
            index++;
        }

        if (descripcion) {
            fieldsToUpdate.push(`descripcion = $${index}`);
            values.push(descripcion);
            index++;
        }

        if (permisosenlace) {
            const validPermisos = ['ninguno', 'lectura', 'escritura'];
            if (!validPermisos.includes(permisosenlace)) {
                return res.status(400).json({ error: 'Valor inválido para permisosenlace' });
            }
            fieldsToUpdate.push(`permisosenlace = $${index}`);
            values.push(permisosenlace);
            index++;
        }

        // Si no hay campos para actualizar, devolvemos un error
        if (fieldsToUpdate.length === 0) {
            return res.status(400).json({ error: 'No se proporcionaron campos para actualizar' });
        }

        // Añadimos el ID al final de los valores
        values.push(req.params.id);

        // Construimos la consulta dinámica
        const queryText = `
            UPDATE proyectos 
            SET ${fieldsToUpdate.join(', ')} 
            WHERE id = $${index}
        `;

        // Ejecutamos la consulta
        await pool.query(queryText, values);

        res.status(200).json({ msg: "El proyecto fue actualizado exitosamente" });
    } catch (e) {
        console.error('Error al actualizar el proyecto:', e);
        res.status(500).json({ error: 'Error al actualizar el proyecto', detalles: e.toString() });
    }
};



// Eliminar un proyecto
export const deleteProyecto = async (req, res) => {
    try {
        const queryText = 'DELETE FROM proyectos WHERE id = $1';
        await pool.query(queryText, [req.params.id]);
        res.status(200).json({ msg: 'El proyecto fue eliminado exitosamente' });
    } catch (e) {
        console.error('Error al eliminar el proyecto:', e);
        res.status(500).json({ error: 'Error al eliminar el proyecto', detalles: e.toString() });
    }
}
