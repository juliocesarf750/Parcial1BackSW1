import { Router } from "express";
import { createProyecto, deleteProyecto, getProyecto, getProyectos, getProyectosPorUsuario, updateProyecto } from "../controllers/proyectos.controllers.js";
import { checkAuth } from "../middleware/auth.js";

const router = Router();

router.get('/api/proyectos',checkAuth, getProyectos);
router.get('/api/usuarios/:id/proyectos',checkAuth, getProyectosPorUsuario);
router.get('/api/proyectos/:id',checkAuth, getProyecto);
router.post('/api/proyectos',checkAuth, createProyecto);
router.delete('/api/proyectos/:id',checkAuth, deleteProyecto);
router.put('/api/proyectos/:id',checkAuth, updateProyecto);

export default router;
