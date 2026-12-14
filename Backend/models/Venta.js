import { DataTypes } from 'sequelize';
import { sequelize } from '../database.js';

const Venta = sequelize.define('Venta', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cliente_id: DataTypes.INTEGER,
  ci_cliente: DataTypes.STRING(30),
  nombre_cliente: DataTypes.STRING(255),
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  total: DataTypes.DECIMAL(10, 2),
}, {
  tableName: 'ventas',
  timestamps: false,
});

export default Venta;
