import { pool } from "../db.js";
import bcrypt from 'bcrypt';
import { tokenSign } from "../helpers/generateToken.js";

const saltRounds = 10; // Para el hash de la contraseña

// Registro de un nuevo usuario
export const register = async (req, res) => {
    try {
        const { nombre, apellido, telefono, email, password } = req.body;

        // Verificar si el email ya está registrado
        const userExists = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ error: 'El correo electrónico ya está en uso' });
        }

        // Encriptar la contraseña
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insertar el nuevo usuario
        const queryText = `
            INSERT INTO usuarios (nombre, apellido, telefono, email, password)
            VALUES ($1, $2, $3, $4, $5) RETURNING id, nombre, apellido, telefono, email
        `;
        const values = [nombre, apellido, telefono, email, hashedPassword];
        const result = await pool.query(queryText, values);

        const newUser = result.rows[0];
        res.status(201).json({ message: 'Usuario registrado exitosamente', user: newUser });
    } catch (e) {
        console.error('Error al registrar el usuario:', e);
        res.status(500).json({ error: 'Error al registrar el usuario', detalles: e.toString() });
    }
};

// Login de un usuario
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Verificar si el usuario existe
        const userExists = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        if (userExists.rows.length === 0) {
            return res.status(401).json({ error: 'Contraseña o usuario incorrecta' });
        }

        const user = userExists.rows[0];

        // Comparar la contraseña
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Contraseña o usuario incorrecta' });
        }

        const tokenSession = await tokenSign(user);

        // Si el login es exitoso (puedes generar un token JWT aquí si lo deseas)
        res.status(200).json({ message: 'Login exitoso', user: { id: user.id, nombre: user.nombre, email: user.email , tokenSession } });
    } catch (e) {
        console.error('Error en el login del usuario:', e);
        res.status(500).json({ error: 'Error en el login del usuario', detalles: e.toString() });
    }
};
