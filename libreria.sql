-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 01-12-2026 a las 20:13:28
-- Versión del servidor: 10.11.16-MariaDB
-- Versión de PHP: 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `libreria`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_ventas`
--

CREATE TABLE `detalle_ventas` (
  `id` int(11) NOT NULL,
  `venta_id` int(11) NOT NULL,
  `libro_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `detalle_ventas`
--

INSERT INTO `detalle_ventas` (`id`, `venta_id`, `libro_id`, `cantidad`, `precio_unitario`) VALUES
(1, 1, 2, 1, 195.00),
(2, 2, 3, 3, 150.00),
(3, 3, 10, 2, 210.00),
(4, 4, 8, 2, 185.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `editoriales`
--

CREATE TABLE `editoriales` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `telefono` varchar(50) DEFAULT NULL,
  `pais` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `editoriales`
--

INSERT INTO `editoriales` (`id`, `nombre`, `email`, `telefono`, `pais`) VALUES
(1, 'Ediciones Urano', 'contacto@edicionesurano.com', '+34 912 345 678', 'España'),
(2, 'Penguin Random House', 'info@penguin.com', '+1 800 733 3000', 'Estados Unidos'),
(3, 'Editorial Planeta', 'info@planeta.es', '+34 934 928 000', 'España'),
(4, 'Editorial Anagrama', 'contacto@anagrama-ed.es', NULL, 'España'),
(5, 'Editorial Siruela', 'info@siruela.com', NULL, 'España'),
(6, 'Editorial Crítica', 'info@ed-critica.es', NULL, 'España'),
(7, 'Editorial Debate', NULL, NULL, 'España');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `libros`
--

CREATE TABLE `libros` (
  `id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `autor` varchar(255) NOT NULL,
  `categoria` varchar(100) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `editorial_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `libros`
--

INSERT INTO `libros` (`id`, `titulo`, `autor`, `categoria`, `precio`, `stock`, `editorial_id`) VALUES
(1, 'Hábitos Atómicos', 'James Clear', 'Desarrollo Personal', 120.00, 50, 1),
(2, 'Fundamentos de JavaScript', 'Marijn Haverbeke', 'Programación', 195.00, 30, 2),
(3, '¿Sueñan los androides con ovejas eléctricas?', 'Philip K. Dick', 'Ciencia Ficción', 150.00, 17, 3),
(4, 'Clean Code', 'Robert C. Martin', 'Programación', 220.50, 15, 2),
(5, 'El Padrino', 'Mario Puzo', 'Ficción', 135.00, 40, 3),
(6, 'El adversario', 'Emmanuel Carrère', 'Literatura', 148.00, 8, 4),
(7, 'Los detectives salvajes', 'Roberto Bolaño', 'Novela', 190.00, 4, 4),
(8, 'El infinito en un junco', 'Irene Vallejo', 'Ensayo', 185.00, 8, 5),
(9, 'Una breve historia del tiempo', 'Stephen Hawking', 'Ciencia', 165.00, 6, 6),
(10, 'Sapiens: De animales a dioses', 'Yuval Noah Harari', 'Historia', 210.00, 10, 7),
(11, 'Cumbres borrascosas', 'Emily Brontë', 'Clasicos', 220.00, 8, 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `id` int(11) NOT NULL,
  `ci` varchar(30) DEFAULT NULL,
  `nombre` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `fecha_registro` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `ci`, `nombre`, `email`, `fecha_registro`) VALUES
(1, '900000001', 'Carlos Mendoza', 'carlos.m@email.com', '2026-11-23 16:20:43'),
(2, '900000002', 'Lucía Ramos', 'lucia.r@email.com', '2026-11-23 16:20:43'),
(3, '900000003', 'Mario Vargas', 'mario.v@email.com', '2026-11-23 16:20:43'),
(4, '900000004', 'Andrea Silva', 'andrea.silva@example.test', CURRENT_TIMESTAMP),
(5, '900000005', 'Mateo Ruiz', 'mateo.ruiz@example.test', CURRENT_TIMESTAMP),
(6, '900000006', 'Lucía Paredes', 'lucia.paredes@example.test', CURRENT_TIMESTAMP);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id` int(11) NOT NULL,
  `cliente_id` int(11) DEFAULT NULL,
  `ci_cliente` varchar(30) DEFAULT NULL,
  `nombre_cliente` varchar(255) DEFAULT NULL,
  `fecha` timestamp NULL DEFAULT current_timestamp(),
  `total` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id`, `cliente_id`, `ci_cliente`, `nombre_cliente`, `fecha`, `total`) VALUES
(1, 2, NULL, 'Lucía Ramos', '2026-09-18 19:40:45', 195.00),
(2, 3, NULL, 'Mario Vargas', '2026-09-18 19:51:25', 450.00),
(3, 2, NULL, 'Lucía Ramos', '2026-11-26 17:42:43', 420.00),
(4, 3, NULL, 'Mario Vargas', '2026-12-13 22:16:54', 370.00);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `venta_id` (`venta_id`),
  ADD KEY `libro_id` (`libro_id`);

--
-- Indices de la tabla `editoriales`
--
ALTER TABLE `editoriales`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `libros`
--
ALTER TABLE `libros`
  ADD PRIMARY KEY (`id`),
  ADD KEY `editorial_id` (`editorial_id`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ci` (`ci`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cliente_id` (`cliente_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `editoriales`
--
ALTER TABLE `editoriales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `libros`
--
ALTER TABLE `libros`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  ADD CONSTRAINT `detalle_ventas_ibfk_1` FOREIGN KEY (`venta_id`) REFERENCES `ventas` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_ventas_ibfk_2` FOREIGN KEY (`libro_id`) REFERENCES `libros` (`id`);

--
-- Filtros para la tabla `libros`
--
ALTER TABLE `libros`
  ADD CONSTRAINT `libros_ibfk_1` FOREIGN KEY (`editorial_id`) REFERENCES `editoriales` (`id`) ON DELETE SET NULL;

-- Filtros para la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
