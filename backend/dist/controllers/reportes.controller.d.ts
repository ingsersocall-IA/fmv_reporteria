import { Request, Response } from 'express';
/**
 * Controlador para generación de reportes
 * Equivalente a funciones de generación de reportes en VBA
 */
export declare class ReportesController {
    /**
     * Genera reporte consolidado de Ingresos
     * GET /api/reportes/consolidado/ingresos
     */
    static generarConsolidadoIngresos(_req: Request, res: Response): Promise<void>;
    /**
     * Genera reporte consolidado de Egresos
     * GET /api/reportes/consolidado/egresos
     */
    static generarConsolidadoEgresos(_req: Request, res: Response): Promise<void>;
    /**
     * Genera reporte individual de Ingresos por unidad
     * POST /api/reportes/individual/ingresos
     * Body: { unidad: string, fechaTope?: string }
     */
    static generarIndividualIngresos(req: Request, res: Response): Promise<void>;
    /**
     * Genera reporte individual de Egresos por unidad
     * POST /api/reportes/individual/egresos
     * Body: { unidad: string, fechaTope?: string }
     */
    static generarIndividualEgresos(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=reportes.controller.d.ts.map