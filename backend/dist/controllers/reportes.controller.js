"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportesController = void 0;
const report_generator_service_1 = require("../services/report-generator.service");
const database_1 = require("../config/database");
const path = __importStar(require("path"));
/**
 * Controlador para generación de reportes
 * Equivalente a funciones de generación de reportes en VBA
 */
class ReportesController {
    /**
     * Obtiene sugerencias para filtros de reportes (unidad y fecha tope)
     * GET /api/reportes/sugerencias
     */
    static async getSugerencias(_req, res) {
        try {
            const unidadesRows = await (0, database_1.dbAll)(`
        SELECT unidad
        FROM (
          SELECT TRIM(unidad) AS unidad FROM ingresos
          UNION
          SELECT TRIM(unidad) AS unidad FROM egresos
          UNION
          SELECT TRIM(unidades) AS unidad FROM unidades
        )
        WHERE unidad IS NOT NULL AND unidad <> ''
        ORDER BY unidad
      `);
            const fechasRows = await (0, database_1.dbAll)(`
        SELECT fecha
        FROM (
          SELECT fecha FROM ingresos WHERE fecha IS NOT NULL AND fecha <> ''
          UNION
          SELECT fecha FROM egresos WHERE fecha IS NOT NULL AND fecha <> ''
        )
        ORDER BY fecha DESC
        LIMIT 10
      `);
            const rango = await (0, database_1.dbGet)(`
        SELECT MIN(fecha) AS minFecha, MAX(fecha) AS maxFecha
        FROM (
          SELECT fecha FROM ingresos WHERE fecha IS NOT NULL AND fecha <> ''
          UNION ALL
          SELECT fecha FROM egresos WHERE fecha IS NOT NULL AND fecha <> ''
        )
      `);
            const unidades = unidadesRows.map((row) => String(row.unidad).trim()).filter(Boolean);
            const fechasSugeridas = fechasRows.map((row) => String(row.fecha).trim()).filter(Boolean);
            const maxFecha = rango?.maxFecha ? String(rango.maxFecha).trim() : '';
            res.json({
                success: true,
                data: {
                    unidadGeneral: 'GENERAL',
                    unidades,
                    fechaTopeSugerida: maxFecha || null,
                    fechasSugeridas,
                    rangoFechas: {
                        min: rango?.minFecha || null,
                        max: maxFecha || null
                    }
                }
            });
        }
        catch (error) {
            console.error('Error obteniendo sugerencias de reportes:', error);
            res.status(500).json({
                error: 'Error al obtener sugerencias de reportes',
                message: error.message
            });
        }
    }
    /**
     * Resumen de ingresos (dinámico)
     * GET /api/reportes/resumen/ingresos
     */
    static async getResumenIngresos(_req, res) {
        try {
            const [totales, porMes, porUnidad] = await Promise.all([
                (0, database_1.dbGet)(`
          SELECT 
            COUNT(*) AS registros,
            COUNT(DISTINCT TRIM(unidad)) AS unidades,
            COALESCE(SUM(COALESCE(importe, 0)), 0) AS montoTotal
          FROM ingresos
        `),
                (0, database_1.dbAll)(`
          SELECT 
            COALESCE(NULLIF(TRIM(mes), ''), 'SIN_MES') AS mes,
            COUNT(*) AS registros,
            COALESCE(SUM(COALESCE(importe, 0)), 0) AS total
          FROM ingresos
          GROUP BY COALESCE(NULLIF(TRIM(mes), ''), 'SIN_MES')
          ORDER BY total DESC
        `),
                (0, database_1.dbAll)(`
          SELECT 
            COALESCE(NULLIF(TRIM(unidad), ''), 'SIN_UNIDAD') AS unidad,
            COUNT(*) AS registros,
            COALESCE(SUM(COALESCE(importe, 0)), 0) AS total
          FROM ingresos
          GROUP BY COALESCE(NULLIF(TRIM(unidad), ''), 'SIN_UNIDAD')
          ORDER BY total DESC
        `),
            ]);
            res.json({
                success: true,
                data: { totales, porMes, porUnidad }
            });
        }
        catch (error) {
            console.error('Error en resumen de ingresos:', error);
            res.status(500).json({
                error: 'Error al obtener resumen de ingresos',
                message: error.message
            });
        }
    }
    /**
     * Resumen de egresos (dinámico)
     * GET /api/reportes/resumen/egresos
     */
    static async getResumenEgresos(_req, res) {
        try {
            const [totales, porMes, porUnidad] = await Promise.all([
                (0, database_1.dbGet)(`
          SELECT 
            COUNT(*) AS registros,
            COUNT(DISTINCT TRIM(unidad)) AS unidades,
            COALESCE(SUM(COALESCE(importe, 0)), 0) AS montoTotal
          FROM egresos
        `),
                (0, database_1.dbAll)(`
          SELECT 
            COALESCE(NULLIF(TRIM(mes), ''), 'SIN_MES') AS mes,
            COUNT(*) AS registros,
            COALESCE(SUM(COALESCE(importe, 0)), 0) AS total
          FROM egresos
          GROUP BY COALESCE(NULLIF(TRIM(mes), ''), 'SIN_MES')
          ORDER BY total DESC
        `),
                (0, database_1.dbAll)(`
          SELECT 
            COALESCE(NULLIF(TRIM(unidad), ''), 'SIN_UNIDAD') AS unidad,
            COUNT(*) AS registros,
            COALESCE(SUM(COALESCE(importe, 0)), 0) AS total
          FROM egresos
          GROUP BY COALESCE(NULLIF(TRIM(unidad), ''), 'SIN_UNIDAD')
          ORDER BY total DESC
        `),
            ]);
            res.json({
                success: true,
                data: { totales, porMes, porUnidad }
            });
        }
        catch (error) {
            console.error('Error en resumen de egresos:', error);
            res.status(500).json({
                error: 'Error al obtener resumen de egresos',
                message: error.message
            });
        }
    }
    /**
     * Reporte Balance (ingresos - egresos) por unidad
     * GET /api/reportes/balance
     */
    static async getReporteBalance(_req, res) {
        try {
            const [porUnidad, totales] = await Promise.all([
                (0, database_1.dbAll)(`
          WITH ing AS (
            SELECT TRIM(unidad) AS unidad, SUM(COALESCE(importe, 0)) AS totalIngresos
            FROM ingresos
            GROUP BY TRIM(unidad)
          ),
          egr AS (
            SELECT TRIM(unidad) AS unidad, SUM(COALESCE(importe, 0)) AS totalEgresos
            FROM egresos
            GROUP BY TRIM(unidad)
          ),
          un AS (
            SELECT unidad FROM ing
            UNION
            SELECT unidad FROM egr
          )
          SELECT
            COALESCE(NULLIF(un.unidad, ''), 'SIN_UNIDAD') AS unidad,
            COALESCE(ing.totalIngresos, 0) AS ingresos,
            COALESCE(egr.totalEgresos, 0) AS egresos,
            COALESCE(ing.totalIngresos, 0) - COALESCE(egr.totalEgresos, 0) AS balance
          FROM un
          LEFT JOIN ing ON ing.unidad = un.unidad
          LEFT JOIN egr ON egr.unidad = un.unidad
          ORDER BY balance DESC
        `),
                (0, database_1.dbGet)(`
          SELECT
            (SELECT COALESCE(SUM(COALESCE(importe, 0)), 0) FROM ingresos) AS totalIngresos,
            (SELECT COALESCE(SUM(COALESCE(importe, 0)), 0) FROM egresos) AS totalEgresos
        `),
            ]);
            const totalIngresos = Number(totales?.totalIngresos || 0);
            const totalEgresos = Number(totales?.totalEgresos || 0);
            res.json({
                success: true,
                data: {
                    totales: {
                        totalIngresos,
                        totalEgresos,
                        balanceNeto: totalIngresos - totalEgresos
                    },
                    porUnidad
                }
            });
        }
        catch (error) {
            console.error('Error en reporte balance:', error);
            res.status(500).json({
                error: 'Error al obtener reporte balance',
                message: error.message
            });
        }
    }
    /**
     * BALANCIN (dinámico) por partida
     * GET /api/reportes/balancin
     */
    static async getBalancin(_req, res) {
        try {
            const [porPartida, topUnidades] = await Promise.all([
                (0, database_1.dbAll)(`
          WITH ing AS (
            SELECT TRIM(partida_desc) AS partida, SUM(COALESCE(importe, 0)) AS totalIngresos
            FROM ingresos
            GROUP BY TRIM(partida_desc)
          ),
          egr AS (
            SELECT TRIM(partida_desc) AS partida, SUM(COALESCE(importe, 0)) AS totalEgresos
            FROM egresos
            GROUP BY TRIM(partida_desc)
          ),
          pa AS (
            SELECT partida FROM ing
            UNION
            SELECT partida FROM egr
          )
          SELECT
            COALESCE(NULLIF(pa.partida, ''), 'SIN_PARTIDA') AS partida,
            COALESCE(ing.totalIngresos, 0) AS ingresos,
            COALESCE(egr.totalEgresos, 0) AS egresos,
            COALESCE(ing.totalIngresos, 0) - COALESCE(egr.totalEgresos, 0) AS balance
          FROM pa
          LEFT JOIN ing ON ing.partida = pa.partida
          LEFT JOIN egr ON egr.partida = pa.partida
          ORDER BY ABS(COALESCE(ing.totalIngresos, 0) - COALESCE(egr.totalEgresos, 0)) DESC
          LIMIT 200
        `),
                (0, database_1.dbAll)(`
          WITH ing AS (
            SELECT TRIM(unidad) AS unidad, SUM(COALESCE(importe, 0)) AS totalIngresos
            FROM ingresos
            GROUP BY TRIM(unidad)
          ),
          egr AS (
            SELECT TRIM(unidad) AS unidad, SUM(COALESCE(importe, 0)) AS totalEgresos
            FROM egresos
            GROUP BY TRIM(unidad)
          ),
          un AS (
            SELECT unidad FROM ing
            UNION
            SELECT unidad FROM egr
          )
          SELECT
            COALESCE(NULLIF(un.unidad, ''), 'SIN_UNIDAD') AS unidad,
            COALESCE(ing.totalIngresos, 0) AS ingresos,
            COALESCE(egr.totalEgresos, 0) AS egresos,
            COALESCE(ing.totalIngresos, 0) - COALESCE(egr.totalEgresos, 0) AS balance
          FROM un
          LEFT JOIN ing ON ing.unidad = un.unidad
          LEFT JOIN egr ON egr.unidad = un.unidad
          ORDER BY ABS(COALESCE(ing.totalIngresos, 0) - COALESCE(egr.totalEgresos, 0)) DESC
          LIMIT 20
        `),
            ]);
            res.json({
                success: true,
                data: {
                    porPartida,
                    topUnidades
                }
            });
        }
        catch (error) {
            console.error('Error en balancín:', error);
            res.status(500).json({
                error: 'Error al obtener balancín',
                message: error.message
            });
        }
    }
    /**
     * Genera reporte consolidado de Ingresos
     * GET /api/reportes/consolidado/ingresos
     */
    static async generarConsolidadoIngresos(_req, res) {
        try {
            console.log('📊 Solicitud de reporte consolidado de Ingresos');
            const filePath = await report_generator_service_1.ReportGeneratorService.generateConsolidadoIngresos();
            const fileName = path.basename(filePath);
            res.download(filePath, fileName, (err) => {
                if (err) {
                    console.error('Error descargando archivo:', err);
                    if (!res.headersSent) {
                        res.status(500).json({ error: 'Error al descargar el reporte' });
                    }
                }
                else {
                    console.log(`✅ Reporte descargado: ${fileName}`);
                }
            });
        }
        catch (error) {
            console.error('Error generando reporte de ingresos:', error);
            const message = error?.message || 'Error al generar reporte';
            if (String(message).toLowerCase().includes('no hay datos')) {
                res.status(404).json({
                    error: 'SIN_DATOS',
                    message
                });
                return;
            }
            res.status(500).json({
                error: 'Error al generar reporte',
                message
            });
        }
    }
    /**
     * Genera reporte consolidado de Egresos
     * GET /api/reportes/consolidado/egresos
     */
    static async generarConsolidadoEgresos(_req, res) {
        try {
            console.log('📊 Solicitud de reporte consolidado de Egresos');
            const filePath = await report_generator_service_1.ReportGeneratorService.generateConsolidadoEgresos();
            const fileName = path.basename(filePath);
            res.download(filePath, fileName, (err) => {
                if (err) {
                    console.error('Error descargando archivo:', err);
                    if (!res.headersSent) {
                        res.status(500).json({ error: 'Error al descargar el reporte' });
                    }
                }
                else {
                    console.log(`✅ Reporte descargado: ${fileName}`);
                }
            });
        }
        catch (error) {
            console.error('Error generando reporte de egresos:', error);
            const message = error?.message || 'Error al generar reporte';
            if (String(message).toLowerCase().includes('no hay datos')) {
                res.status(404).json({
                    error: 'SIN_DATOS',
                    message
                });
                return;
            }
            res.status(500).json({
                error: 'Error al generar reporte',
                message
            });
        }
    }
    /**
     * Genera reporte individual de Ingresos por unidad
     * POST /api/reportes/individual/ingresos
     * Body: { unidad: string, fechaTope?: string }
     */
    static async generarIndividualIngresos(req, res) {
        try {
            const { unidad, fechaTope } = req.body;
            if (!unidad) {
                res.status(400).json({ error: 'Se requiere el parámetro "unidad"' });
                return;
            }
            console.log(`📊 Generando reporte individual de Ingresos para unidad: ${unidad}`);
            const fechaTopeDate = fechaTope ? new Date(fechaTope) : undefined;
            const filePath = await report_generator_service_1.ReportGeneratorService.generateIndividualIngresos(unidad, fechaTopeDate);
            const fileName = path.basename(filePath);
            res.download(filePath, fileName, (err) => {
                if (err) {
                    console.error('Error descargando archivo:', err);
                    if (!res.headersSent) {
                        res.status(500).json({ error: 'Error al descargar el reporte' });
                    }
                }
                else {
                    console.log(`✅ Reporte individual de Ingresos descargado: ${fileName}`);
                }
            });
        }
        catch (error) {
            console.error('Error generando reporte individual de ingresos:', error);
            const message = error?.message || 'Error al generar reporte';
            if (String(message).toLowerCase().includes('no hay datos')) {
                res.status(404).json({
                    error: 'SIN_DATOS',
                    message
                });
                return;
            }
            res.status(500).json({
                error: 'Error al generar reporte',
                message
            });
        }
    }
    /**
     * Genera reporte individual de Egresos por unidad
     * POST /api/reportes/individual/egresos
     * Body: { unidad: string, fechaTope?: string }
     */
    static async generarIndividualEgresos(req, res) {
        try {
            const { unidad, fechaTope } = req.body;
            if (!unidad) {
                res.status(400).json({ error: 'Se requiere el parámetro "unidad"' });
                return;
            }
            console.log(`📊 Generando reporte individual de Egresos para unidad: ${unidad}`);
            const fechaTopeDate = fechaTope ? new Date(fechaTope) : undefined;
            const filePath = await report_generator_service_1.ReportGeneratorService.generateIndividualEgresos(unidad, fechaTopeDate);
            const fileName = path.basename(filePath);
            res.download(filePath, fileName, (err) => {
                if (err) {
                    console.error('Error descargando archivo:', err);
                    if (!res.headersSent) {
                        res.status(500).json({ error: 'Error al descargar el reporte' });
                    }
                }
                else {
                    console.log(`✅ Reporte individual de Egresos descargado: ${fileName}`);
                }
            });
        }
        catch (error) {
            console.error('Error generando reporte individual de egresos:', error);
            const message = error?.message || 'Error al generar reporte';
            if (String(message).toLowerCase().includes('no hay datos')) {
                res.status(404).json({
                    error: 'SIN_DATOS',
                    message
                });
                return;
            }
            res.status(500).json({
                error: 'Error al generar reporte',
                message
            });
        }
    }
}
exports.ReportesController = ReportesController;
//# sourceMappingURL=reportes.controller.js.map
