import { Router } from 'express';
import { deleteUsuario, getUsuario, getUsuarios, updateUsuario } from '../controllers/usuarios.controllers.js';
import { checkAuth } from '../middleware/auth.js';


const router = Router();

router.get('/api/usuarios',checkAuth, getUsuarios);
router.get('/api/usuarios/:id',checkAuth, getUsuario);
router.put('/api/usuarios/:id',checkAuth, updateUsuario);
router.delete('/api/usuarios/:id',checkAuth, deleteUsuario);

export default router;
