-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 14-07-2026 a las 23:49:00
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `vod_ujgh_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `analiticas`
--

CREATE TABLE `analiticas` (
  `id_analitica` bigint(20) NOT NULL,
  `id_estudiante` int(11) DEFAULT NULL,
  `id_video` int(11) DEFAULT NULL,
  `porcentaje_visto` int(11) DEFAULT 0,
  `ultima_visualizacion` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `analiticas`
--

INSERT INTO `analiticas` (`id_analitica`, `id_estudiante`, `id_video`, `porcentaje_visto`, `ultima_visualizacion`) VALUES
(1, 6, 1, 56, '2026-07-08 04:47:36');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `cedula` varchar(255) NOT NULL,
  `nombre_completo` varchar(100) NOT NULL,
  `correo_institucional` varchar(100) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `rol` varchar(255) DEFAULT NULL,
  `fecha_registro` timestamp NOT NULL DEFAULT current_timestamp(),
  `contrasena` varchar(255) DEFAULT NULL,
  `correo` varchar(255) DEFAULT NULL,
  `nombres` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `cedula`, `nombre_completo`, `correo_institucional`, `password_hash`, `rol`, `fecha_registro`, `contrasena`, `correo`, `nombres`) VALUES
(1, '31702552', 'Paulina Perez', 'paulinaperez552@ujgh.edu.ve', '123456', 'PROFESOR', '2026-05-26 23:05:54', '123456', NULL, ''),
(6, '30634276', 'Josgledy Herrra', 'josgledyherrea@ujgh.edu.ve', '123456', 'estudiante', '2026-07-07 23:31:06', '123456', NULL, 'Josgledy Herrra'),
(7, '32491785', 'Ricardo Materano', 'rikicaldo123@ujgh.edu.ve', NULL, 'estudiante', '2026-07-14 16:07:26', '123456', 'rikicaldo123@ujgh.edu.ve', 'Ricardo Materano'),
(8, '7823109', 'Jose Herrera', 'joseherrera109@ujgh.edu.ve', NULL, 'profesor', '2026-07-14 20:17:02', '123456', NULL, 'Jose Herrera');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `videos`
--

CREATE TABLE `videos` (
  `id_video` int(11) NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `url_manifest_hls` varchar(255) NOT NULL,
  `id_profesor_autor` int(11) DEFAULT NULL,
  `fecha_subida` timestamp NOT NULL DEFAULT current_timestamp(),
  `duracion_segundos` int(11) NOT NULL,
  `materia` varchar(100) DEFAULT NULL,
  `url_manifiesto` varchar(500) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `videos`
--

INSERT INTO `videos` (`id_video`, `titulo`, `descripcion`, `url_manifest_hls`, `id_profesor_autor`, `fecha_subida`, `duracion_segundos`, `materia`, `url_manifiesto`) VALUES
(1, 'Clase 1: Arquitectura de Redes', 'Introducción al streaming adaptativo para la Escuela de Sistemas.', 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 1, '2026-05-26 23:05:54', 0, NULL, '');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `analiticas`
--
ALTER TABLE `analiticas`
  ADD PRIMARY KEY (`id_analitica`),
  ADD UNIQUE KEY `id_estudiante` (`id_estudiante`,`id_video`),
  ADD KEY `id_video` (`id_video`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `cedula` (`cedula`),
  ADD UNIQUE KEY `correo_institucional` (`correo_institucional`);

--
-- Indices de la tabla `videos`
--
ALTER TABLE `videos`
  ADD PRIMARY KEY (`id_video`),
  ADD KEY `id_profesor_autor` (`id_profesor_autor`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `analiticas`
--
ALTER TABLE `analiticas`
  MODIFY `id_analitica` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `videos`
--
ALTER TABLE `videos`
  MODIFY `id_video` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `analiticas`
--
ALTER TABLE `analiticas`
  ADD CONSTRAINT `analiticas_ibfk_1` FOREIGN KEY (`id_estudiante`) REFERENCES `usuarios` (`id_usuario`),
  ADD CONSTRAINT `analiticas_ibfk_2` FOREIGN KEY (`id_video`) REFERENCES `videos` (`id_video`);

--
-- Filtros para la tabla `videos`
--
ALTER TABLE `videos`
  ADD CONSTRAINT `videos_ibfk_1` FOREIGN KEY (`id_profesor_autor`) REFERENCES `usuarios` (`id_usuario`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
