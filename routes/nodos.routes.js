import { Router } from 'express';
import { createNodo, deleteNodo, getNodo, getNodos, getNodosPorProyecto, updateNodo } from '../controllers/nodos.controllers.js';
import { checkAuth } from '../middleware/auth.js';


const router = Router();

// Definir las rutas
router.get('/api/nodos',checkAuth, getNodos); // Obtener todos los nodos

router.get('/api/nodos/:id',checkAuth, getNodo); // Obtener un nodo por ID
router.get('/api/proyectos/:proyecto_id/nodos',checkAuth, getNodosPorProyecto);
router.post('/api/nodos',checkAuth, createNodo); // Crear un nuevo nodo
router.put('/api/nodos/:id',checkAuth, updateNodo); // Actualizar un nodo por ID
router.delete('/api/nodos/:id',checkAuth, deleteNodo); // Eliminar un nodo por ID

export default router;
