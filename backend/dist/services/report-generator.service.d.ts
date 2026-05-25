/**
 * Servicio para generar reportes en Excel
 * Equivalente a BuildReporteIngresos() y BuildReporteEgresos() en VBA
 */
export declare class ReportGeneratorService {
    private static readonly C_VINO;
    private static readonly C_AZUL;
    private static readonly C_DORADO;
    private static readonly C_GRIS;
    /**
     * Genera reporte consolidado de Ingresos por Unidades
     * Equivalente a BuildReporteIngresos() en VBA
     */
    static generateConsolidadoIngresos(): Promise<string>;
    /**
     * Genera reporte consolidado de Egresos por Unidades
     * Equivalente a BuildReporteEgresos() en VBA
     */
    static generateConsolidadoEgresos(): Promise<string>;
    /**
     * Agrupa ingresos por unidad
     */
    private static groupByUnidad;
    /**
     * Agrupa egresos por unidad
     */
    private static groupEgresosByUnidad;
    /**
     * Aplica bordes a un bloque de celdas
     * Equivalente a ApplyBlockBorders() en VBA
     */
    private static applyBlockBorders;
    /**
     * Genera reporte individual de Ingresos por unidad
     * Equivalente a BuildReporteUnidad_Ingresos() en VBA
     */
    static generateIndividualIngresos(unidad: string, fechaTope?: Date): Promise<string>;
    /**
     * Genera reporte individual de Egresos por unidad
     * Equivalente a BuildReporteUnidad_Egresos() en VBA
     */
    static generateIndividualEgresos(unidad: string, fechaTope?: Date): Promise<string>;
    /**
     * Convierte RGB a hex para ExcelJS
     */
    private static rgbToHex;
}
//# sourceMappingURL=report-generator.service.d.ts.map