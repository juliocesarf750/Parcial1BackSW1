import { pool } from "../db.js";

// Obtener todos los usuarios (sin contraseña)
export const getUsuarios = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, nombre, apellido, telefono, email FROM usuarios');
        res.status(200).json(result.rows);
    } catch (e) {
        console.error('Error al obtener los usuarios:', e);
        res.status(500).json({ error: 'Error al obtener los usuarios', detalles: e.toString() });
    }
};

// Obtener un usuario por ID (sin contraseña)
export const getUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT id, nombre, apellido, telefono, email FROM usuarios WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.status(200).json(result.rows[0]);
    } catch (e) {
        console.error('Error al obtener el usuario:', e);
        res.status(500).json({ error: 'Error al obtener el usuario', detalles: e.toString() });
    }
};

// Actualizar un usuario
export const updateUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apellido, telefono, email } = req.body;

        // Verificar si el usuario existe
        const userExists = await pool.query('SELECT * FROM usuarios WHERE id = $1', [id]);
        if (userExists.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Actualizar los campos
        const queryText = `
            UPDATE usuarios SET 
                nombre = $1, 
                apellido = $2, 
                telefono = $3, 
                email = $4
            WHERE id = $5
            RETURNING id, nombre, apellido, telefono, email
        `;
        const values = [nombre, apellido, telefono, email, id];
        const result = await pool.query(queryText, values);

        const updatedUser = result.rows[0];
        res.status(200).json({ message: 'Usuario actualizado exitosamente', user: updatedUser });
    } catch (e) {
        console.error('Error al actualizar el usuario:', e);
        res.status(500).json({ error: 'Error al actualizar el usuario', detalles: e.toString() });
    }
};

// Eliminar un usuario
export const deleteUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar si el usuario existe
        const userExists = await pool.query('SELECT * FROM usuarios WHERE id = $1', [id]);
        if (userExists.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Eliminar el usuario
        await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);

        res.status(200).json({ message: 'Usuario eliminado exitosamente' });
    } catch (e) {
        console.error('Error al eliminar el usuario:', e);
        res.status(500).json({ error: 'Error al eliminar el usuario', detalles: e.toString() });
    }
};
