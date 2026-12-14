import { Op } from 'sequelize';
import { sequelize } from '../database.js';
import { createInvoicePdf } from '../invoice.js';
import { Cliente, DetalleVenta, Libro, Venta } from '../modelos/index.js';
import { badRequest, notFound } from '../utilidades/httpErrors.js';

export const listarVentas = async (_req, res) => {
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
};

export const descargarComprobante = async (req, res) => {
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
};

export const crearVenta = async (req, res) => {
  const { cliente: clienteBody, items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest('Agrega al menos un libro a la venta.');
  }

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

  let clienteNuevo = false;
  const venta = await sequelize.transaction(async (transaction) => {
    let cliente = null;
    if (datosCliente) {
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
    if (!Number.isFinite(total) || total > 99999999.99) throw badRequest('El total excede el límite permitido.');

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
};

