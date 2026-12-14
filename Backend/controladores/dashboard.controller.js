import { col, fn, literal, Op } from 'sequelize';
import { Cliente, DetalleVenta, Libro, Venta } from '../modelos/index.js';

export const obtenerDashboard = async (_req, res) => {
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
};
