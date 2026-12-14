import { DataTypes } from 'sequelize';
import { sequelize } from '../database.js';

const Libro = sequelize.define('Libro', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  titulo: DataTypes.STRING(255),
  autor: DataTypes.STRING(255),
  categoria: DataTypes.STRING(100),
  precio: DataTypes.DECIMAL(10, 2),
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  editorial_id: DataTypes.INTEGER,
}, {
  tableName: 'libros',
  timestamps: false,
});

export default Libro;
