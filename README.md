# Librería Creativa

Sistema web para la gestión de catálogo, editoriales y registro de ventas de una librería.

## Estructura del proyecto

- `Frontend/`: Interfaz web desarrollada con React y Vite.
- `Backend/`: API REST construida con Node.js, Express y Sequelize.
- `Backend/modelos/`: modelos de la base de datos y sus relaciones.
- `Backend/controladores/`: lógica que procesa las solicitudes de la API.
- `Backend/rutas/`: endpoints que conectan las URLs con sus controladores.
- `Backend/middlewares/` y `Backend/utilidades/`: utilidades compartidas para rutas y errores.
- `libreria.sql`: Script con la estructura de tablas y datos iniciales para MySQL/MariaDB.

## Requisitos

- Node.js (versión 20 o superior)
- Servidor MySQL o MariaDB (XAMPP, Laragon o instalación local)

## Instalación y configuración

1. Instala las dependencias desde la carpeta raíz del proyecto:
   ```bash
   npm install
   ```

2. Crea la base de datos `libreria` en MySQL e importa el archivo `libreria.sql`.

3. Crea el archivo `Backend/.env` tomando como plantilla `Backend/.env.example` y coloca tus datos de conexión local (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`).

## Cómo ejecutar el proyecto

Para levantar tanto el **Backend** como el **Frontend** al mismo tiempo con un solo comando desde la raíz, ejecuta:

```bash
npm run dev:all
```

Una vez iniciado, abre en tu navegador `http://localhost:5173` (el servidor API corre en paralelo en el puerto `3001`).

*(Opcional)* Si necesitas iniciar cada parte por separado en dos terminales distintas:
- **Backend:** `npm run server:dev`
- **Frontend:** `npm run dev`

## Módulos incluidos

- **Panel principal:** Vista general con estadísticas, ingresos del mes, ventas recientes y libros más vendidos.
- **Catálogo:** Creación, edición, búsqueda, filtrado y eliminación de libros.
- **Editoriales:** Gestión de editoriales y conteo de libros registrados por cada una.
- **Ventas:** Registro de ventas con validación y descuento automático de stock, historial y resumen mensual.

## Autor

Proyecto creado por **Ariel Jarem Villarroel Gonzales**.