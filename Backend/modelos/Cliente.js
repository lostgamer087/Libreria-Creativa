import { DataTypes } from 'sequelize';
import { sequelize } from '../database.js';

const Cliente = sequelize.define('Cliente', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ci: DataTypes.STRING(30),
  nombre: DataTypes.STRING(255),
  email: DataTypes.STRING(255),
  fecha_registro: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'clientes',
  timestamps: false,
});

export default Cliente;
