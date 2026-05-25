"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const archivos_controller_1 = require("../controllers/archivos.controller");
const multer_1 = require("../config/multer");
const router = (0, express_1.Router)();
/**
 * Rutas para manejo de archivos Excel
 */
// Upload de archivo de Ingresos/Egresos
router.post('/upload-ingresos-egresos', multer_1.uploadSingle, archivos_controller_1.ArchivosController.uploadIngresosEgresos);
// Upload de archivo de Unidades
router.post('/upload-unidades', multer_1.uploadSingle, archivos_controller_1.ArchivosController.uploadUnidades);
// Upload de archivo de Clasificadores
router.post('/upload-clasificadores', multer_1.uploadSingle, archivos_controller_1.ArchivosController.uploadClasificadores);
// Actualizar todos los archivos (equivalente a Actualizar_Conexiones_Libro)
router.post('/actualizar-todos', multer_1.uploadMultiple, archivos_controller_1.ArchivosController.actualizarTodos);
// Carga automática desde carpetas predeterminadas (data y bd)
router.post('/cargar-desde-carpetas', archivos_controller_1.ArchivosController.cargarDesdeCarpetas);
// Obtener estado de datos cargados
router.get('/estado', archivos_controller_1.ArchivosController.getEstado);
// Obtener estado del procesamiento actual
router.get('/estado-procesamiento', archivos_controller_1.ArchivosController.getEstadoProcesamiento);
exports.default = router;
//# sourceMappingURL=archivos.routes.js.map
