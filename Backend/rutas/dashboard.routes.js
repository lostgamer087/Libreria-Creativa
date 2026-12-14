import { Router } from 'express';
import asyncRoute from '../middlewares/asyncRoute.js';
import { obtenerDashboard } from '../controladores/dashboard.controller.js';

const router = Router();

router.get('/', asyncRoute(obtenerDashboard));

export default router;
