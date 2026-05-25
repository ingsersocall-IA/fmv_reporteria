/**
 * Utilidades para parsear archivos Excel
 * Equivalente a funciones helper de VBA como FindTableColumn
 */
export declare class ExcelParserUtil {
    /**
     * Busca el índice de una columna por nombre
     * Equivalente a FindTableColumn en VBA
     */
    static findColumnIndex(headers: string[], columnName: string): number;
    /**
     * Filtra hojas del workbook por patrón en el nombre
     * Equivalente a Text.Contains([Name], "Ing") o Text.Contains([Name], "Egre")
     */
    static filterSheetsByName(sheetNames: string[], pattern: string): string[];
    /**
     * Convierte valor de Excel a tipo apropiado
     */
    static convertValue(value: any): any;
    /**
     * Convierte fecha de Excel a Date
     */
    static excelDateToJSDate(excelDate: number | string): Date | null;
}
//# sourceMappingURL=excel-parser.util.d.ts.map