import { Router } from 'express';
import asyncRoute from '../middlewares/asyncRoute.js';
import {
  actualizarLibro,
  crearLibro,
  eliminarLibro,
  listarLibros,
} from '../controladores/libros.controller.js';

const router = Router();

router.get('/', asyncRoute(listarLibros));
router.post('/', asyncRoute(crearLibro));
router.put('/:id', asyncRoute(actualizarLibro));
router.delete('/:id', asyncRoute(eliminarLibro));

export default router;
