import cors from 'cors';
import express from 'express';
import { sequelize } from './database.js';
import asyncRoute from './middlewares/asyncRoute.js';
import dashboardRoutes from './rutas/dashboard.routes.js';
import editorialesRoutes from './rutas/editoriales.routes.js';
import librosRoutes from './rutas/libros.routes.js';
import ventasRoutes from './rutas/ventas.routes.js';
import { notFound } from './utilidades/httpErrors.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (_req, res) => {
  res.json({
    name: 'Librería API',
    status: 'ok',
    health: '/api/health',
  });
});

app.get('/api/health', asyncRoute(async (_req, res) => {
  await sequelize.authenticate();
  res.json({ status: 'ok', database: 'connected' });
}));

app.use('/api/libros', librosRoutes);
app.use('/api/editoriales', editorialesRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((req, _res, next) => {
  next(notFound(`Ruta no encontrada: ${req.method} ${req.path}`));
});

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ error: 'No se puede eliminar: el registro está relacionado con otros datos.' });
  }
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ error: error.errors.map((item) => item.message).join(' ') });
  }
  if (error.name === 'SequelizeDatabaseError') {
    return res.status(500).json({ error: 'Error de base de datos. Revisa que el esquema coincida con el diagrama.' });
  }
  res.status(error.status || 500).json({
    error: error.status ? error.message : 'Error interno del servidor.',
  });
});

export default app;
