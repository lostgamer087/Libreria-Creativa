import { DataTypes } from 'sequelize';
import { sequelize } from '../database.js';

const Editorial = sequelize.define('Editorial', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: DataTypes.STRING(255),
  email: DataTypes.STRING(255),
  telefono: DataTypes.STRING(50),
  pais: DataTypes.STRING(100),
}, {
  tableName: 'editoriales',
  timestamps: false,
});

export default Editorial;
