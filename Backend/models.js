import { DataTypes } from 'sequelize';
import { sequelize } from './database.js';

// Define los modelos Sequelize para las tablas existentes en MySQL.
const tableOptions = (tableName) => ({
  tableName,
  timestamps: false,
});

export const Editorial = sequelize.define('Editorial', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: DataTypes.STRING(255),
  email: DataTypes.STRING(255),
  telefono: DataTypes.STRING(50),
  pais: DataTypes.STRING(100),
}, tableOptions('editoriales'));

export const Libro = sequelize.define('Libro', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  titulo: DataTypes.STRING(255),
  autor: DataTypes.STRING(255),
  categoria: DataTypes.STRING(100),
  precio: DataTypes.DECIMAL(10, 2),
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  editorial_id: DataTypes.INTEGER,
}, tableOptions('libros'));

// Cada CI identifica un cliente que puede reutilizarse en futuras ventas.
export const Cliente = sequelize.define('Cliente', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ci: DataTypes.STRING(30),
  nombre: DataTypes.STRING(255),
  email: DataTypes.STRING(255),
  fecha_registro: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, tableOptions('clientes'));

// La venta conserva una copia del nombre y CI usados al facturar.
export const Venta = sequelize.define('Venta', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cliente_id: DataTypes.INTEGER,
  ci_cliente: DataTypes.STRING(30),
  nombre_cliente: DataTypes.STRING(255),
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  total: DataTypes.DECIMAL(10, 2),
}, tableOptions('ventas'));

export const DetalleVenta = sequelize.define('DetalleVenta', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  venta_id: DataTypes.INTEGER,
  libro_id: DataTypes.INTEGER,
  cantidad: DataTypes.INTEGER,
  precio_unitario: DataTypes.DECIMAL(10, 2),
}, tableOptions('detalle_ventas'));

// Relaciones que Sequelize usa para consultar datos relacionados.
Editorial.hasMany(Libro, { foreignKey: 'editorial_id', as: 'libros' });
Libro.belongsTo(Editorial, { foreignKey: 'editorial_id', as: 'editorial' });

Cliente.hasMany(Venta, { foreignKey: 'cliente_id', as: 'ventas' });
Venta.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

Venta.hasMany(DetalleVenta, { foreignKey: 'venta_id', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'venta_id', as: 'venta' });

Libro.hasMany(DetalleVenta, { foreignKey: 'libro_id', as: 'detallesVenta' });
DetalleVenta.belongsTo(Libro, { foreignKey: 'libro_id', as: 'libro' });
