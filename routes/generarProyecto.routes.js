import { Router } from 'express';
import { createSpringBootProject } from '../controllers/generarProyectoSprintBoot.controllers.js';
import { checkAuth } from '../middleware/auth.js';


const router = Router();

router.post('/create-project',checkAuth, createSpringBootProject);

export default router;