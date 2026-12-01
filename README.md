# Librería Creativa

Proyecto organizado en dos aplicaciones independientes:

- `Frontend/`: interfaz React/Vite.
- `Backend/`: API REST Express/Sequelize.

La API se conecta a una base MySQL/MariaDB existente.

## Requisitos

- Node.js 20 o posterior.
- MySQL/MariaDB con la base `libreria` y sus tablas creadas a partir del esquema del proyecto.

El backend usa las tablas `editoriales`, `libros`, `niveles`, `usuarios`, `ventas` y `detalle_ventas`. Los modelos usan `timestamps: false` y nombres de tabla explícitos. El servidor no ejecuta `sequelize.sync()` ni crea, modifica o elimina tablas. La tabla `resenas` puede seguir en MySQL, pero no se usa en esta aplicación.

## Configuración

Instala las dependencias de ambos espacios de trabajo desde la raíz:

```powershell
npm install
```

Copia `Backend/.env.example` como `Backend/.env` y edita los valores de conexión:

```powershell
Copy-Item Backend/.env.example Backend/.env
```

Configura `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD` según tu instalación local. No compartas ni subas `Backend/.env`; está excluido por `.gitignore`.

## Iniciar en desarrollo

Para iniciar la API y el frontend juntos:

```powershell
npm run dev:all
```

También puedes iniciar cada aplicación por separado desde la raíz:

```powershell
npm run server:dev
```

En otra terminal, inicia el frontend con `npm run dev`. Abre la dirección que muestra Vite, normalmente `http://localhost:5173`. Vite reenvía las solicitudes `/api` al servidor local en el puerto `3001`. La API comprueba la conexión al arrancar; `GET /api/health` permite comprobarla también.

## Funcionalidades conectadas

- Catálogo: listar, buscar, filtrar, crear, editar y eliminar libros.
- Editoriales: listar con conteo de libros, buscar, crear, editar y eliminar.
- Ventas: listar historial, resumen mensual, libros más vendidos y registrar una venta con detalle; el stock se valida y descuenta dentro de una transacción.
- Panel: conteos, ingresos del mes, ventas recientes y libros más vendidos.

La API solo escucha en `127.0.0.1` por defecto. No incluye autenticación: mantenla local y agrega autenticación/autorización antes de publicarla en Internet. En un despliegue, configura `HOST`, `CLIENT_ORIGIN` y `VITE_API_URL` de acuerdo con los dominios reales.
