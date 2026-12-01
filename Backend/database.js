import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Sequelize } from 'sequelize';

// Carga la configuracion local guardada en Backend/.env.
dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '.env') });

// Comprueba las variables requeridas antes de intentar conectar.
const requiredVariables = ['DB_HOST', 'DB_NAME', 'DB_USER'];
const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
  throw new Error(
    `Faltan variables ${missingVariables.join(', ')}. Copia Backend/.env.example a Backend/.env y configura la conexión.`,
  );
}

// Conexion compartida que utilizan los modelos y las rutas del backend.
export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
  },
);
