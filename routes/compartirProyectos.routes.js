// routes.js
// routes.js
import { Router } from 'express';
import { createCompartirProyecto, createCompartirProyectoUsuarioId, deleteCompartirProyecto, getAllCompartirProyectos, getCompartirProyectoById, getProjectsSharedByMe, getProyectosCompartidosByUsuarioId, getUsuarioPermisoEscritura, getUsuariosByProyectoId, updateCompartirProyecto } from '../controllers/compartirProyectos.controllers.js';
import { checkAuth } from '../middleware/auth.js';


const router = Router();

router.get('/compartir_proyectos',checkAuth, getAllCompartirProyectos);
router.get('/compartir_proyectos/:usuario_id/:proyecto_id',checkAuth, getCompartirProyectoById); 
router.get('/compartir_proyectos/:usuario_id',checkAuth, getProyectosCompartidosByUsuarioId);
router.get('/projects_shared_by_me/:usuario_id',checkAuth, getProjectsSharedByMe);
router.get('/proyecto/:proyecto_id/usuario/:usuario_id/permiso',checkAuth, getUsuarioPermisoEscritura);
router.post('/compartir_proyectos',checkAuth, createCompartirProyecto);
router.post('/compartir_proyectosbyUsuario',checkAuth, createCompartirProyectoUsuarioId);
router.get('/proyectos/:proyecto_id/usuarios',checkAuth, getUsuariosByProyectoId);
router.put('/compartir_proyectos/:usuario_id/:proyecto_id',checkAuth, updateCompartirProyecto);
router.delete('/compartir_proyectos/:usuario_id/:proyecto_id',checkAuth, deleteCompartirProyecto);

export default router;

