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
exports.ExcelReaderService = void 0;
const XLSX = __importStar(require("xlsx"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Servicio para leer archivos Excel
 * Equivalente a lectura de hojas Excel en VBA
 */
class ExcelReaderService {
    /**
     * Lee un archivo Excel y retorna el workbook de xlsx
     */
    static async readWorkbook(filePath) {
        try {
            const fileBuffer = fs.readFileSync(filePath);
            const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
            return workbook;
        }
        catch (error) {
            throw new Error(`Error al leer el archivo Excel: ${error}`);
        }
    }
    /**
     * Obtiene los nombres de las hojas del workbook
     */
    static getSheetNames(workbook) {
        return workbook.SheetNames;
    }
    /**
     * Convierte una hoja de Excel a array de objetos
     * @param headerRow Fila donde están los encabezados (0-indexed)
     */
    static sheetToJson(workbook, sheetName, headerRow = 0) {
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet) {
            throw new Error(`La hoja "${sheetName}" no existe en el workbook`);
        }
        // Usar sheet_to_json con el parámetro range para especificar desde qué fila empezar
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        // Crear un nuevo rango que empiece desde headerRow
        const dataRange = {
            s: { r: headerRow, c: range.s.c },
            e: range.e
        };
        // Convertir a JSON usando el rango especificado
        const data = XLSX.utils.sheet_to_json(worksheet, {
            defval: null,
            range: dataRange,
            header: 0 // Usar la primera fila del rango como encabezados
        });
        return data;
    }
    /**
     * Obtiene los encabezados de una hoja
     * Busca la primera fila con datos válidos (no vacía, no solo títulos)
     */
    static getHeaders(workbook, sheetName, startRow = 0) {
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet) {
            throw new Error(`La hoja "${sheetName}" no existe en el workbook`);
        }
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        const maxRows = Math.min(range.e.r, 20); // Buscar en las primeras 20 filas
        // Buscar la primera fila con al menos 3 columnas con datos
        let headerRow = startRow;
        for (let row = startRow; row <= maxRows; row++) {
            let nonEmptyCount = 0;
            const rowHeaders = [];
            for (let col = range.s.c; col <= range.e.c; col++) {
                const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                const cell = worksheet[cellAddress];
                const value = cell ? String(cell.v || '').trim() : '';
                rowHeaders.push(value);
                if (value !== '') {
                    nonEmptyCount++;
                }
            }
            // Si encontramos una fila con al menos 3 columnas con datos, usar esa como encabezados
            if (nonEmptyCount >= 3) {
                headerRow = row;
                return rowHeaders;
            }
        }
        // Si no encontramos una fila válida, usar la primera fila
        const headers = [];
        for (let col = range.s.c; col <= range.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: headerRow, c: col });
            const cell = worksheet[cellAddress];
            headers.push(cell ? String(cell.v || '') : '');
        }
        return headers;
    }
    /**
     * Encuentra la fila donde empiezan los datos (después de los encabezados)
     */
    static findDataStartRow(workbook, sheetName, headerRow) {
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet) {
            return headerRow + 1;
        }
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        // Buscar la primera fila después de los encabezados que tenga datos
        for (let row = headerRow + 1; row <= range.e.r; row++) {
            let hasData = false;
            for (let col = range.s.c; col <= range.e.c; col++) {
                const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                const cell = worksheet[cellAddress];
                if (cell && cell.v !== null && cell.v !== undefined && String(cell.v).trim() !== '') {
                    hasData = true;
                    break;
                }
            }
            if (hasData) {
                return row;
            }
        }
        return headerRow + 1;
    }
    /**
     * Valida que un workbook tenga las hojas esperadas
     */
    static validateSheets(workbook, expectedSheets) {
        return expectedSheets.every(sheetName => workbook.SheetNames.includes(sheetName));
    }
    /**
     * Valida formato de archivo
     */
    static validateFileFormat(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        return ['.xlsx', '.xls', '.xlsm'].includes(ext);
    }
}
exports.ExcelReaderService = ExcelReaderService;
//# sourceMappingURL=excel-reader.service.js.map