import * as XLSX from 'xlsx';
/**
 * Servicio para leer archivos Excel
 * Equivalente a lectura de hojas Excel en VBA
 */
export declare class ExcelReaderService {
    /**
     * Lee un archivo Excel y retorna el workbook de xlsx
     */
    static readWorkbook(filePath: string): Promise<XLSX.WorkBook>;
    /**
     * Obtiene los nombres de las hojas del workbook
     */
    static getSheetNames(workbook: XLSX.WorkBook): string[];
    /**
     * Convierte una hoja de Excel a array de objetos
     * @param headerRow Fila donde están los encabezados (0-indexed)
     */
    static sheetToJson(workbook: XLSX.WorkBook, sheetName: string, headerRow?: number): any[];
    /**
     * Obtiene los encabezados de una hoja
     * Busca la primera fila con datos válidos (no vacía, no solo títulos)
     */
    static getHeaders(workbook: XLSX.WorkBook, sheetName: string, startRow?: number): string[];
    /**
     * Encuentra la fila donde empiezan los datos (después de los encabezados)
     */
    static findDataStartRow(workbook: XLSX.WorkBook, sheetName: string, headerRow: number): number;
    /**
     * Valida que un workbook tenga las hojas esperadas
     */
    static validateSheets(workbook: XLSX.WorkBook, expectedSheets: string[]): boolean;
    /**
     * Valida formato de archivo
     */
    static validateFileFormat(filePath: string): boolean;
}
//# sourceMappingURL=excel-reader.service.d.ts.map