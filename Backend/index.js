import app from './app.js';
import { sequelize } from './database.js';

// Direccion y puerto donde se publica la API.
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3001);

// Inicia el servidor solo si MySQL acepta la conexion.
try {
  await sequelize.authenticate();
  console.log('Conexión a MySQL establecida.');
  app.listen(port, host, () => {
    console.log(`API disponible en http://${host}:${port}`);
  });
} catch (error) {
  console.error('No se pudo conectar a MySQL. Revisa Backend/.env y que MySQL esté iniciado.', error);
  process.exitCode = 1;
}
