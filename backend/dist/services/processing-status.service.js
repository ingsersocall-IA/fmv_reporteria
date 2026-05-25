"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processingStatusService = void 0;
class ProcessingStatusService {
    constructor() {
        this.status = {
            status: 'idle',
            progress: 0,
            message: 'Listo para procesar archivos'
        };
    }
    /**
     * Inicia el procesamiento
     */
    startProcessing() {
        this.status = {
            status: 'processing',
            progress: 0,
            message: 'Iniciando procesamiento...',
            startTime: new Date()
        };
    }
    /**
     * Actualiza el progreso
     */
    updateProgress(progress, message) {
        this.status.progress = Math.min(100, Math.max(0, progress));
        this.status.message = message;
    }
    /**
     * Marca como completado
     */
    completeProcessing(results) {
        this.status = {
            status: 'completed',
            progress: 100,
            message: 'Procesamiento completado exitosamente',
            startTime: this.status.startTime,
            endTime: new Date(),
            results
        };
    }
    /**
     * Marca como error
     */
    errorProcessing(error) {
        this.status = {
            ...this.status,
            status: 'error',
            message: `Error: ${error}`,
            error,
            endTime: new Date()
        };
    }
    /**
     * Obtiene el estado actual
     */
    getStatus() {
        return { ...this.status };
    }
    /**
     * Resetea el estado
     */
    reset() {
        this.status = {
            status: 'idle',
            progress: 0,
            message: 'Listo para procesar archivos'
        };
    }
}
exports.processingStatusService = new ProcessingStatusService();
//# sourceMappingURL=processing-status.service.js.map