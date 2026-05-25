import { Request, Response } from 'express';
/**
 * Controlador para manejo de archivos Excel
 * Equivalente a Actualizar_Conexiones_Libro() en VBA
 */
export declare class ArchivosController {
    /**
     * Upload y procesamiento de archivo de Ingresos/Egresos
     * POST /api/archivos/upload-ingresos-egresos
     */
    static uploadIngresosEgresos(req: Request, res: Response): Promise<void>;
    /**
     * Upload y procesamiento de archivo de Unidades
     * POST /api/archivos/upload-unidades
     */
    static uploadUnidades(req: Request, res: Response): Promise<void>;
    /**
     * Upload y procesamiento de archivo de Clasificadores
     * POST /api/archivos/upload-clasificadores
     */
    static uploadClasificadores(req: Request, res: Response): Promise<void>;
    /**
     * Actualizar todos los archivos
     * Equivalente a Actualizar_Conexiones_Libro() en VBA
     * POST /api/archivos/actualizar-todos
     */
    static actualizarTodos(req: Request, res: Response): Promise<void>;
    /**
     * Obtener estado de los datos cargados
     * GET /api/archivos/estado
     */
    static getEstado(_req: Request, res: Response): Promise<void>;
    /**
     * Obtener estado del procesamiento actual
     * GET /api/archivos/estado-procesamiento
     */
    static getEstadoProcesamiento(_req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=archivos.controller.d.ts.map