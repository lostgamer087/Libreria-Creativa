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

export const Nivel = sequelize.define('Nivel', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: DataTypes.STRING(100),
  puntos_minimos: DataTypes.INTEGER,
  descuento_porcentaje: DataTypes.DECIMAL(5, 2),
}, tableOptions('niveles'));

export const Usuario = sequelize.define('Usuario', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: DataTypes.STRING(255),
  email: DataTypes.STRING(255),
  nivel_id: DataTypes.INTEGER,
  puntos: { type: DataTypes.INTEGER, defaultValue: 0 },
  estado: { type: DataTypes.ENUM('Activo', 'Inactivo', 'Suspendido'), defaultValue: 'Activo' },
  fecha_registro: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, tableOptions('usuarios'));

// Venta guarda el encabezado; DetalleVenta guarda los libros de esa venta.
export const Venta = sequelize.define('Venta', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  usuario_id: DataTypes.INTEGER,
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

Nivel.hasMany(Usuario, { foreignKey: 'nivel_id', as: 'usuarios' });
Usuario.belongsTo(Nivel, { foreignKey: 'nivel_id', as: 'nivel' });

Usuario.hasMany(Venta, { foreignKey: 'usuario_id', as: 'ventas' });
Venta.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

Venta.hasMany(DetalleVenta, { foreignKey: 'venta_id', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'venta_id', as: 'venta' });

Libro.hasMany(DetalleVenta, { foreignKey: 'libro_id', as: 'detallesVenta' });
DetalleVenta.belongsTo(Libro, { foreignKey: 'libro_id', as: 'libro' });
