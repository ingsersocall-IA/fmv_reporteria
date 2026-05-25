"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reportes_controller_1 = require("../controllers/reportes.controller");
const router = (0, express_1.Router)();
/**
 * Rutas para generación de reportes
 */
// Sugerencias para UI (unidad/fecha tope)
router.get('/sugerencias', reportes_controller_1.ReportesController.getSugerencias);
// Resúmenes dinámicos estilo Excel
router.get('/resumen/ingresos', reportes_controller_1.ReportesController.getResumenIngresos);
router.get('/resumen/egresos', reportes_controller_1.ReportesController.getResumenEgresos);
router.get('/balance', reportes_controller_1.ReportesController.getReporteBalance);
router.get('/balancin', reportes_controller_1.ReportesController.getBalancin);
// Reporte consolidado de Ingresos
router.get('/consolidado/ingresos', reportes_controller_1.ReportesController.generarConsolidadoIngresos);
// Reporte consolidado de Egresos
router.get('/consolidado/egresos', reportes_controller_1.ReportesController.generarConsolidadoEgresos);
// Reporte individual de Ingresos
router.post('/individual/ingresos', reportes_controller_1.ReportesController.generarIndividualIngresos);
// Reporte individual de Egresos
router.post('/individual/egresos', reportes_controller_1.ReportesController.generarIndividualEgresos);
exports.default = router;
//# sourceMappingURL=reportes.routes.js.map
