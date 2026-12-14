import { Router } from 'express';
import asyncRoute from '../middleware/asyncRoute.js';
import {
  crearVenta,
  descargarComprobante,
  listarVentas,
} from '../controllers/ventas.controller.js';

const router = Router();

router.get('/', asyncRoute(listarVentas));
router.get('/:id/comprobante', asyncRoute(descargarComprobante));
router.post('/', asyncRoute(crearVenta));

export default router;
