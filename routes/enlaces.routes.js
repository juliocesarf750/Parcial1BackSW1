import { Router } from 'express'; 
import { createEnlace, deleteEnlace, getEnlace, getEnlaces, getEnlacesPorProyecto, updateEnlace } from '../controllers/enlaces.controllers.js';
import { checkAuth } from '../middleware/auth.js';

const router = Router();

// Definir las rutas
router.get('/api/enlaces',checkAuth, getEnlaces); // Obtener todos los enlaces
router.get('/api/proyectos/:proyecto_id/enlaces',checkAuth, getEnlacesPorProyecto);
router.get('/api/enlaces/:id',checkAuth, getEnlace); // Obtener un enlace por ID
router.post('/api/enlaces',checkAuth, createEnlace); // Crear un nuevo enlace
router.put('/api/enlaces/:id',checkAuth, updateEnlace); // Actualizar un enlace por ID
router.delete('/api/enlaces/:id',checkAuth, deleteEnlace); // Eliminar un enlace por ID

export default router;
