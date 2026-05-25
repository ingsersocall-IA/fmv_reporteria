"use strict";
// Utilidades para parsear archivos Excel
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExcelParserUtil = void 0;
/**
 * Utilidades para parsear archivos Excel
 * Equivalente a funciones helper de VBA como FindTableColumn
 */
class ExcelParserUtil {
    /**
     * Busca el índice de una columna por nombre
     * Equivalente a FindTableColumn en VBA
     */
    static findColumnIndex(headers, columnName) {
        const normalizedName = columnName.trim().toUpperCase();
        return headers.findIndex(h => h.trim().toUpperCase() === normalizedName);
    }
    /**
     * Filtra hojas del workbook por patrón en el nombre
     * Equivalente a Text.Contains([Name], "Ing") o Text.Contains([Name], "Egre")
     */
    static filterSheetsByName(sheetNames, pattern) {
        return sheetNames.filter(name => name.toUpperCase().includes(pattern.toUpperCase()));
    }
    /**
     * Convierte valor de Excel a tipo apropiado
     */
    static convertValue(value) {
        if (value === null || value === undefined) {
            return null;
        }
        // Si es número, retornar como número
        if (typeof value === 'number') {
            return value;
        }
        // Si es string que parece número, convertir
        if (typeof value === 'string') {
            const trimmed = value.trim();
            if (trimmed === '')
                return null;
            // Intentar convertir a número
            const num = Number(trimmed);
            if (!isNaN(num) && trimmed !== '') {
                return num;
            }
            return trimmed;
        }
        return value;
    }
    /**
     * Convierte fecha de Excel a Date
     */
    static excelDateToJSDate(excelDate) {
        if (typeof excelDate === 'string') {
            const date = new Date(excelDate);
            return isNaN(date.getTime()) ? null : date;
        }
        if (typeof excelDate === 'number') {
            // Excel cuenta los días desde el 1 de enero de 1900
            const excelEpoch = new Date(1899, 11, 30);
            const jsDate = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000);
            return jsDate;
        }
        return null;
    }
}
exports.ExcelParserUtil = ExcelParserUtil;
//# sourceMappingURL=excel-parser.util.js.map