import { DataTypes } from 'sequelize';
import { sequelize } from '../database.js';

const DetalleVenta = sequelize.define('DetalleVenta', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  venta_id: DataTypes.INTEGER,
  libro_id: DataTypes.INTEGER,
  cantidad: DataTypes.INTEGER,
  precio_unitario: DataTypes.DECIMAL(10, 2),
}, {
  tableName: 'detalle_ventas',
  timestamps: false,
});

export default DetalleVenta;
