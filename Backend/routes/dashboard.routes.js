import { Router } from 'express';
import asyncRoute from '../middleware/asyncRoute.js';
import { obtenerDashboard } from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/', asyncRoute(obtenerDashboard));

export default router;
