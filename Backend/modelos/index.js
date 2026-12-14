import Cliente from './Cliente.js';
import DetalleVenta from './DetalleVenta.js';
import Editorial from './Editorial.js';
import Libro from './Libro.js';
import Venta from './Venta.js';

Editorial.hasMany(Libro, { foreignKey: 'editorial_id', as: 'libros' });
Libro.belongsTo(Editorial, { foreignKey: 'editorial_id', as: 'editorial' });

Cliente.hasMany(Venta, { foreignKey: 'cliente_id', as: 'ventas' });
Venta.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

Venta.hasMany(DetalleVenta, { foreignKey: 'venta_id', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'venta_id', as: 'venta' });

Libro.hasMany(DetalleVenta, { foreignKey: 'libro_id', as: 'detallesVenta' });
DetalleVenta.belongsTo(Libro, { foreignKey: 'libro_id', as: 'libro' });

export { Cliente, DetalleVenta, Editorial, Libro, Venta };
