import { Router } from 'express';
import asyncRoute from '../middleware/asyncRoute.js';
import {
  actualizarEditorial,
  crearEditorial,
  eliminarEditorial,
  listarEditoriales,
} from '../controllers/editoriales.controller.js';

const router = Router();

router.get('/', asyncRoute(listarEditoriales));
router.post('/', asyncRoute(crearEditorial));
router.put('/:id', asyncRoute(actualizarEditorial));
router.delete('/:id', asyncRoute(eliminarEditorial));

export default router;
