/**
 * Servicio para rastrear el estado del procesamiento de archivos
 */
interface ProcessingStatus {
    status: 'idle' | 'processing' | 'completed' | 'error';
    progress: number;
    message: string;
    startTime?: Date;
    endTime?: Date;
    results?: {
        ingresos?: {
            total: number;
            unidades: number;
        };
        egresos?: {
            total: number;
            unidades: number;
        };
        unidades?: {
            total: number;
        };
        clasificadores?: {
            total: number;
        };
    };
    error?: string;
}
declare class ProcessingStatusService {
    private status;
    /**
     * Inicia el procesamiento
     */
    startProcessing(): void;
    /**
     * Actualiza el progreso
     */
    updateProgress(progress: number, message: string): void;
    /**
     * Marca como completado
     */
    completeProcessing(results: ProcessingStatus['results']): void;
    /**
     * Marca como error
     */
    errorProcessing(error: string): void;
    /**
     * Obtiene el estado actual
     */
    getStatus(): ProcessingStatus;
    /**
     * Resetea el estado
     */
    reset(): void;
}
export declare const processingStatusService: ProcessingStatusService;
export {};
//# sourceMappingURL=processing-status.service.d.ts.map