import { Router } from 'express';
import asyncRoute from '../middlewares/asyncRoute.js';
import {
  crearVenta,
  descargarComprobante,
  listarVentas,
} from '../controladores/ventas.controller.js';

const router = Router();

router.get('/', asyncRoute(listarVentas));
router.get('/:id/comprobante', asyncRoute(descargarComprobante));
router.post('/', asyncRoute(crearVenta));

export default router;
