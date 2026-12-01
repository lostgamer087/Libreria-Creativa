import cors from 'cors';
import express from 'express';
import { col, fn, Op, literal } from 'sequelize';
import { sequelize } from './database.js';
import {
  DetalleVenta,
  Editorial,
  Libro,
  Usuario,
  Venta,
} from './models.js';

// Configuracion de Express, CORS y lectura de solicitudes JSON.
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

// Reenvia al manejador central los errores de rutas asincronas.
const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const httpError = (status, message) => Object.assign(new Error(message), { status });
const badRequest = (message) => httpError(400, message);
const notFound = (message) => httpError(404, message);

// Estado de la API y verificacion de la conexion a MySQL.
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

// Libros: listar, crear, editar y eliminar registros del catalogo.
app.get('/api/libros', asyncRoute(async (_req, res) => {
  const libros = await Libro.findAll({
    include: [{ model: Editorial, as: 'editorial', attributes: ['id', 'nombre'] }],
    order: [['titulo', 'ASC']],
  });
  res.json(libros);
}));

app.post('/api/libros', asyncRoute(async (req, res) => {
  const { titulo, autor, categoria, precio, stock, editorial_id } = req.body;
  if (!titulo?.trim() || !autor?.trim() || !categoria?.trim() ||
      !Number.isFinite(Number(precio)) || Number(precio) < 0 ||
      !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    throw badRequest('Título, autor, categoría, precio válido y stock no negativo son obligatorios.');
  }
  const libro = await Libro.create({
    titulo: titulo.trim(),
    autor: autor.trim(),
    categoria: categoria.trim(),
    precio,
    stock,
    editorial_id: editorial_id || null,
  });
  res.status(201).json(await Libro.findByPk(libro.id, {
    include: [{ model: Editorial, as: 'editorial', attributes: ['id', 'nombre'] }],
  }));
}));

app.put('/api/libros/:id', asyncRoute(async (req, res) => {
  const libro = await Libro.findByPk(req.params.id);
  if (!libro) throw notFound('No se encontró el libro.');

  const { titulo, autor, categoria, precio, stock, editorial_id } = req.body;
  if (!titulo?.trim() || !autor?.trim() || !categoria?.trim() ||
      !Number.isFinite(Number(precio)) || Number(precio) < 0 ||
      !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    throw badRequest('Título, autor, categoría, precio válido y stock no negativo son obligatorios.');
  }
  await libro.update({
    titulo: titulo.trim(),
    autor: autor.trim(),
    categoria: categoria.trim(),
    precio,
    stock,
    editorial_id: editorial_id || null,
  });
  res.json(await Libro.findByPk(libro.id, {
    include: [{ model: Editorial, as: 'editorial', attributes: ['id', 'nombre'] }],
  }));
}));

app.delete('/api/libros/:id', asyncRoute(async (req, res) => {
  const libro = await Libro.findByPk(req.params.id);
  if (!libro) throw notFound('No se encontró el libro.');
  await libro.destroy();
  res.status(204).end();
}));

// Editoriales: consultar editoriales y administrar sus datos.
app.get('/api/editoriales', asyncRoute(async (_req, res) => {
  const editoriales = await Editorial.findAll({
    attributes: {
      include: [[fn('COUNT', col('libros.id')), 'librosActivos']],
    },
    include: [{ model: Libro, as: 'libros', attributes: [], required: false }],
    group: ['Editorial.id'],
    order: [['nombre', 'ASC']],
  });
  res.json(editoriales);
}));

app.post('/api/editoriales', asyncRoute(async (req, res) => {
  const { nombre, email, telefono, pais } = req.body;
  if (!nombre?.trim()) throw badRequest('El nombre de la editorial es obligatorio.');
  const editorial = await Editorial.create({
    nombre: nombre.trim(),
    email: email || null,
    telefono: telefono || null,
    pais: pais || null,
  });
  res.status(201).json(editorial);
}));

app.put('/api/editoriales/:id', asyncRoute(async (req, res) => {
  const editorial = await Editorial.findByPk(req.params.id);
  if (!editorial) throw notFound('No se encontró la editorial.');
  const { nombre, email, telefono, pais } = req.body;
  if (!nombre?.trim()) throw badRequest('El nombre de la editorial es obligatorio.');
  await editorial.update({
    nombre: nombre.trim(),
    email: email || null,
    telefono: telefono || null,
    pais: pais || null,
  });
  res.json(editorial);
}));

app.delete('/api/editoriales/:id', asyncRoute(async (req, res) => {
  const editorial = await Editorial.findByPk(req.params.id);
  if (!editorial) throw notFound('No se encontró la editorial.');
  await editorial.destroy();
  res.status(204).end();
}));

// Usuarios: obtiene los socios activos disponibles para registrar ventas.
app.get('/api/usuarios', asyncRoute(async (_req, res) => {
  const usuarios = await Usuario.findAll({
    where: { estado: 'Activo' },
    attributes: ['id', 'nombre', 'email'],
    order: [['nombre', 'ASC']],
  });
  res.json(usuarios);
}));

// Ventas: consulta el historial y registra ventas con sus detalles.
app.get('/api/ventas', asyncRoute(async (_req, res) => {
  const ventas = await Venta.findAll({
    include: [
      { model: Usuario, as: 'usuario', attributes: ['id', 'nombre'] },
      {
        model: DetalleVenta,
        as: 'detalles',
        attributes: ['id', 'cantidad', 'precio_unitario'],
        include: [{ model: Libro, as: 'libro', attributes: ['id', 'titulo'] }],
      },
    ],
    order: [['fecha', 'DESC']],
  });
  res.json(ventas);
}));

app.post('/api/ventas', asyncRoute(async (req, res) => {
  const { usuario_id, items } = req.body;
  if (!Number.isInteger(Number(usuario_id)) || !Array.isArray(items) || items.length === 0) {
    throw badRequest('Selecciona un socio y agrega al menos un libro a la venta.');
  }
  const usuario = await Usuario.findOne({ where: { id: usuario_id, estado: 'Activo' } });
  if (!usuario) throw badRequest('El socio no existe o no está activo.');

  const ids = items.map((item) => Number(item.libro_id));
  if (ids.some((id) => !Number.isInteger(id)) ||
      items.some((item) => !Number.isInteger(Number(item.cantidad)) || Number(item.cantidad) < 1)) {
    throw badRequest('Cada libro debe tener una cantidad entera mayor que cero.');
  }
  if (new Set(ids).size !== ids.length) {
    throw badRequest('No repitas un libro en la misma venta.');
  }

  const venta = await sequelize.transaction(async (transaction) => {
    const libros = await Libro.findAll({
      where: { id: { [Op.in]: ids } },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    const librosPorId = new Map(libros.map((libro) => [libro.id, libro]));
    let total = 0;
    const detalles = items.map((item) => {
      const libro = librosPorId.get(Number(item.libro_id));
      const cantidad = Number(item.cantidad);
      if (!libro) throw badRequest(`No existe el libro ${item.libro_id}.`);
      if (Number(libro.stock) < cantidad) throw badRequest(`Stock insuficiente para «${libro.titulo}».`);
      total += Number(libro.precio) * cantidad;
      return { libro, cantidad, precio_unitario: libro.precio };
    });
    if (!Number.isFinite(total) || total > 99999999.99) throw badRequest('El total excede el límite permitido.');

    const nuevaVenta = await Venta.create({
      usuario_id: usuario.id,
      total: total.toFixed(2),
    }, { transaction });
    for (const { libro, cantidad, precio_unitario } of detalles) {
      await DetalleVenta.create({
        venta_id: nuevaVenta.id,
        libro_id: libro.id,
        cantidad,
        precio_unitario,
      }, { transaction });
      await libro.decrement('stock', { by: cantidad, transaction });
    }
    return nuevaVenta;
  });

  const ventaConDetalles = await Venta.findByPk(venta.id, {
    include: [
      { model: Usuario, as: 'usuario', attributes: ['id', 'nombre'] },
      {
        model: DetalleVenta,
        as: 'detalles',
        include: [{ model: Libro, as: 'libro', attributes: ['id', 'titulo'] }],
      },
    ],
  });
  res.status(201).json(ventaConDetalles);
}));

// Dashboard: calcula conteos, ingresos y resumenes para el panel principal.
app.get('/api/dashboard', asyncRoute(async (_req, res) => {
  const comienzoMes = new Date();
  comienzoMes.setDate(1);
  comienzoMes.setHours(0, 0, 0, 0);

  const [libros, usuarios, ventasMes, ingresos, recientes, masVendidos] = await Promise.all([
    Libro.count(),
    Usuario.count({ where: { estado: 'Activo' } }),
    Venta.count({ where: { fecha: { [Op.gte]: comienzoMes } } }),
    Venta.sum('total', { where: { fecha: { [Op.gte]: comienzoMes } } }),
    Venta.findAll({
      limit: 5,
      order: [['fecha', 'DESC']],
      include: [{ model: Usuario, as: 'usuario', attributes: ['nombre'] }],
    }),
    DetalleVenta.findAll({
      attributes: ['libro_id', [fn('SUM', col('cantidad')), 'unidadesVendidas']],
      include: [{ model: Libro, as: 'libro', attributes: ['titulo', 'autor'] }],
      group: ['libro_id', 'libro.id'],
      order: [[literal('unidadesVendidas'), 'DESC']],
      limit: 3,
    }),
  ]);

  res.json({ libros, usuarios, ventasMes, ingresos: Number(ingresos || 0), recientes, masVendidos });
}));

// Devuelve 404 cuando la solicitud no coincide con ninguna ruta.
app.use((req, _res, next) => {
  next(notFound(`Ruta no encontrada: ${req.method} ${req.path}`));
});

// Convierte errores de validacion y de base de datos en respuestas JSON.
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
