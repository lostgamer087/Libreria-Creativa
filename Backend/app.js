import cors from 'cors';
import express from 'express';
import { col, fn, Op, literal } from 'sequelize';
import { sequelize } from './database.js';
import { createInvoicePdf } from './invoice.js';
import {
  DetalleVenta,
  Editorial,
  Libro,
  Cliente,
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

// Consulta el historial de ventas con sus clientes y artículos.
app.get('/api/ventas', asyncRoute(async (_req, res) => {
  const ventas = await Venta.findAll({
    include: [
      { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'ci'] },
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

// Genera un comprobante PDF usando los datos guardados de la venta.
app.get('/api/ventas/:id/comprobante', asyncRoute(async (req, res) => {
  const ventaId = Number(req.params.id);
  if (!Number.isInteger(ventaId) || ventaId < 1) throw badRequest('El número de venta no es válido.');

  const venta = await Venta.findByPk(ventaId, {
    include: [{
      model: DetalleVenta,
      as: 'detalles',
      include: [{ model: Libro, as: 'libro', attributes: ['titulo'] }],
    }],
  });
  if (!venta) throw notFound('No se encontró la venta.');

  const pdf = await createInvoicePdf(venta.toJSON());
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="comprobante-venta-${venta.id}.pdf"`,
    'Cache-Control': 'no-store',
  });
  res.send(pdf);
}));

// Registra la venta con un cliente identificado por CI o de forma anónima.
app.post('/api/ventas', asyncRoute(async (req, res) => {
  const { cliente: clienteBody, items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest('Agrega al menos un libro a la venta.');
  }

  // Sin cliente, la venta es anónima; si se identifica, se requieren CI y nombre.
  let datosCliente = null;
  if (clienteBody !== undefined && clienteBody !== null) {
    if (typeof clienteBody !== 'object' || Array.isArray(clienteBody)) {
      throw badRequest('Los datos del cliente no son válidos.');
    }
    const ci = typeof clienteBody.ci === 'string' ? clienteBody.ci.trim() : '';
    const nombre = typeof clienteBody.nombre === 'string' ? clienteBody.nombre.trim() : '';
    if (!ci || !nombre) throw badRequest('El CI y el nombre completo del cliente son obligatorios.');
    if (ci.length > 30 || nombre.length > 255) {
      throw badRequest('El CI o el nombre del cliente excede el máximo permitido.');
    }
    datosCliente = { ci, nombre };
  }

  const ids = items.map((item) => Number(item.libro_id));
  if (ids.some((id) => !Number.isInteger(id)) ||
      items.some((item) => !Number.isInteger(Number(item.cantidad)) || Number(item.cantidad) < 1)) {
    throw badRequest('Cada libro debe tener una cantidad entera mayor que cero.');
  }
  if (new Set(ids).size !== ids.length) {
    throw badRequest('No repitas un libro en la misma venta.');
  }

  // Mantiene el cliente, la venta, los detalles y el stock en una sola transacción.
  let clienteNuevo = false;
  const venta = await sequelize.transaction(async (transaction) => {
    let cliente = null;
    if (datosCliente) {
      // Reutiliza el registro por CI o crea uno para próximas compras.
      [cliente, clienteNuevo] = await Cliente.findOrCreate({
        where: { ci: datosCliente.ci },
        defaults: datosCliente,
        transaction,
      });
      if (!clienteNuevo && cliente.nombre !== datosCliente.nombre) {
        await cliente.update({ nombre: datosCliente.nombre }, { transaction });
      }
    }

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
    // El total se calcula con precios y stock obtenidos de la base de datos.
    if (!Number.isFinite(total) || total > 99999999.99) throw badRequest('El total excede el límite permitido.');

    // Guarda los datos en la venta para mantenerlos aunque luego cambie el cliente.
    const nuevaVenta = await Venta.create({
      cliente_id: cliente?.id || null,
      ci_cliente: datosCliente?.ci || null,
      nombre_cliente: datosCliente?.nombre || null,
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
      { model: Cliente, as: 'cliente', attributes: ['id', 'nombre', 'ci'] },
      {
        model: DetalleVenta,
        as: 'detalles',
        include: [{ model: Libro, as: 'libro', attributes: ['id', 'titulo'] }],
      },
    ],
  });
  res.status(201).json({ ...ventaConDetalles.toJSON(), clienteNuevo });
}));

// Resumen mensual y libros más vendidos que se muestran en el panel de ventas.
app.get('/api/dashboard', asyncRoute(async (_req, res) => {
  const comienzoMes = new Date();
  comienzoMes.setDate(1);
  comienzoMes.setHours(0, 0, 0, 0);

  const [libros, clientes, ventasMes, ingresos, recientes, masVendidos] = await Promise.all([
    Libro.count(),
    Cliente.count(),
    Venta.count({ where: { fecha: { [Op.gte]: comienzoMes } } }),
    Venta.sum('total', { where: { fecha: { [Op.gte]: comienzoMes } } }),
    Venta.findAll({
      limit: 5,
      order: [['fecha', 'DESC']],
      include: [{ model: Cliente, as: 'cliente', attributes: ['nombre', 'ci'] }],
    }),
    DetalleVenta.findAll({
      attributes: ['libro_id', [fn('SUM', col('cantidad')), 'unidadesVendidas']],
      include: [{ model: Libro, as: 'libro', attributes: ['titulo', 'autor'] }],
      group: ['libro_id', 'libro.id'],
      order: [[literal('unidadesVendidas'), 'DESC']],
      limit: 3,
    }),
  ]);

  res.json({ libros, clientes, ventasMes, ingresos: Number(ingresos || 0), recientes, masVendidos });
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
