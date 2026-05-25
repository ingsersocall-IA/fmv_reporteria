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
exports.DataExtractionService = void 0;
const excel_reader_service_1 = require("./excel-reader.service");
const excel_parser_util_1 = require("../utils/excel-parser.util");
const XLSX = __importStar(require("xlsx"));
/**
 * Servicio de extracción de datos
 * Equivalente a las consultas Power Query en Excel
 * Implementa la lógica de filtrado y transformación de datos
 */
class DataExtractionService {
    /**
     * Extrae ingresos desde archivo Excel
     * Equivalente a: Ingresos_cons = Table.SelectRows(Origen, each Text.Contains([Name], "Ing"))
     *                = Table.ExpandTableColumn(#"Personalizada agregada", "Egresos", {"Data"}, {"Data"})
     */
    static async extractIngresos(filePath) {
        const workbook = await excel_reader_service_1.ExcelReaderService.readWorkbook(filePath);
        const sheetNames = excel_reader_service_1.ExcelReaderService.getSheetNames(workbook);
        console.log(`📋 Procesando archivo para ingresos: ${filePath}`);
        console.log(`📋 Hojas encontradas:`, sheetNames);
        // Filtrar hojas que contienen "Ing" (equivalente a Text.Contains([Name], "Ing"))
        const ingresosSheets = excel_parser_util_1.ExcelParserUtil.filterSheetsByName(sheetNames, 'Ing');
        if (ingresosSheets.length === 0) {
            console.warn('⚠️  No se encontraron hojas con "Ing" en el nombre');
            return [];
        }
        console.log(`📋 Hojas de ingresos encontradas:`, ingresosSheets);
        const allIngresos = [];
        for (const sheetName of ingresosSheets) {
            try {
                // Para INGRESOS: encabezados en fila 19 (índice 18), datos desde fila 20 (índice 19)
                const headerRow = 18; // Fila 19 en Excel (0-indexed = 18)
                const dataStartRow = 19; // Fila 20 en Excel (0-indexed = 19)
                const finalHeaders = excel_reader_service_1.ExcelReaderService.getHeaders(workbook, sheetName, headerRow);
                const worksheet = workbook.Sheets[sheetName];
                console.log(`📋 Procesando hoja "${sheetName}"`);
                console.log(`📋 Fila de encabezados: ${headerRow + 1} (Excel)`);
                console.log(`📋 Fila inicio datos: ${dataStartRow + 1} (Excel)`);
                console.log(`📋 Encabezados:`, finalHeaders.filter(h => h.trim() !== ''));
                // Leer datos manualmente desde dataStartRow usando los encabezados
                const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
                const dataRows = [];
                for (let row = dataStartRow; row <= range.e.r; row++) {
                    const rowData = {};
                    for (let col = 0; col < finalHeaders.length; col++) {
                        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                        const cell = worksheet[cellAddress];
                        const headerName = finalHeaders[col]?.trim();
                        if (headerName) {
                            rowData[headerName] = cell ? cell.v : null;
                        }
                    }
                    // Solo agregar si la fila tiene al menos un dato válido
                    if (Object.values(rowData).some(v => v !== null && v !== undefined && v !== '')) {
                        dataRows.push(rowData);
                    }
                }
                console.log(`📋 Total filas de datos encontradas: ${dataRows.length}`);
                // Mapear datos a estructura Ingreso
                let processed = 0;
                let skipped = 0;
                for (const row of dataRows) {
                    const ingreso = this.mapToIngreso(row, finalHeaders);
                    if (ingreso) {
                        allIngresos.push(ingreso);
                        processed++;
                    }
                    else {
                        skipped++;
                        if (skipped <= 3) {
                            console.log(`⚠️  Fila omitida (primeras 3):`, Object.keys(row));
                        }
                    }
                }
                console.log(`✅ Hoja "${sheetName}": ${processed} procesados, ${skipped} omitidos`);
            }
            catch (error) {
                console.error(`❌ Error procesando hoja ${sheetName}:`, error);
            }
        }
        console.log(`✅ Total ingresos extraídos: ${allIngresos.length}`);
        return allIngresos;
    }
    /**
     * Extrae egresos desde archivo Excel
     * Equivalente a: Egresos_cons = Table.SelectRows(Origen, each Text.Contains([Name], "Egre"))
     *                = Table.ExpandTableColumn(#"Columnas quitadas", "Data", {...})
     *                = Table.RemoveColumns(#"Changed Type",{"Name"})
     */
    static async extractEgresos(filePath) {
        const workbook = await excel_reader_service_1.ExcelReaderService.readWorkbook(filePath);
        const sheetNames = excel_reader_service_1.ExcelReaderService.getSheetNames(workbook);
        console.log(`📋 Procesando archivo para egresos: ${filePath}`);
        console.log(`📋 Hojas encontradas:`, sheetNames);
        // Filtrar hojas que contienen "Egre" (equivalente a Text.Contains([Name], "Egre"))
        const egresosSheets = excel_parser_util_1.ExcelParserUtil.filterSheetsByName(sheetNames, 'Egre');
        if (egresosSheets.length === 0) {
            console.warn('⚠️  No se encontraron hojas con "Egre" en el nombre');
            return [];
        }
        console.log(`📋 Hojas de egresos encontradas:`, egresosSheets);
        const allEgresos = [];
        for (const sheetName of egresosSheets) {
            try {
                // Para EGRESOS: encabezados en fila 21 (índice 20), datos desde fila 22 (índice 21)
                const headerRow = 20; // Fila 21 en Excel (0-indexed = 20)
                const dataStartRow = 21; // Fila 22 en Excel (0-indexed = 21)
                const finalHeaders = excel_reader_service_1.ExcelReaderService.getHeaders(workbook, sheetName, headerRow);
                const worksheet = workbook.Sheets[sheetName];
                console.log(`📋 Procesando hoja "${sheetName}"`);
                console.log(`📋 Fila de encabezados: ${headerRow + 1} (Excel)`);
                console.log(`📋 Fila inicio datos: ${dataStartRow + 1} (Excel)`);
                console.log(`📋 Encabezados:`, finalHeaders.filter(h => h.trim() !== ''));
                // Leer datos manualmente desde dataStartRow usando los encabezados
                const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
                const dataRows = [];
                for (let row = dataStartRow; row <= range.e.r; row++) {
                    const rowData = {};
                    for (let col = 0; col < finalHeaders.length; col++) {
                        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                        const cell = worksheet[cellAddress];
                        const headerName = finalHeaders[col]?.trim();
                        if (headerName) {
                            rowData[headerName] = cell ? cell.v : null;
                        }
                    }
                    // Solo agregar si la fila tiene al menos un dato válido
                    if (Object.values(rowData).some(v => v !== null && v !== undefined && v !== '')) {
                        dataRows.push(rowData);
                    }
                }
                console.log(`📋 Total filas de datos encontradas: ${dataRows.length}`);
                // Mapear datos a estructura Egreso
                let processed = 0;
                let skipped = 0;
                for (const row of dataRows) {
                    const egreso = this.mapToEgreso(row, finalHeaders);
                    if (egreso) {
                        allEgresos.push(egreso);
                        processed++;
                    }
                    else {
                        skipped++;
                        if (skipped <= 3) {
                            console.log(`⚠️  Fila omitida (primeras 3):`, Object.keys(row));
                        }
                    }
                }
                console.log(`✅ Hoja "${sheetName}": ${processed} procesados, ${skipped} omitidos`);
            }
            catch (error) {
                console.error(`❌ Error procesando hoja ${sheetName}:`, error);
            }
        }
        console.log(`✅ Total egresos extraídos: ${allEgresos.length}`);
        return allEgresos;
    }
    /**
     * Extrae unidades desde archivo Excel
     * Equivalente a: BD_Unidades = Excel.Workbook(File.Contents(RUTA&"bd\Unidades_FMV.xlsx"))
     *                = Table.RenameColumns(#"Otras columnas quitadas",{{"ID_UNIDADES", "COD_UNIDAD"}})
     */
    static async extractUnidades(filePath) {
        const workbook = await excel_reader_service_1.ExcelReaderService.readWorkbook(filePath);
        const sheetNames = excel_reader_service_1.ExcelReaderService.getSheetNames(workbook);
        // Usar la primera hoja (o buscar hoja específica)
        const sheetName = sheetNames[0];
        const sheetData = excel_reader_service_1.ExcelReaderService.sheetToJson(workbook, sheetName);
        const headers = excel_reader_service_1.ExcelReaderService.getHeaders(workbook, sheetName);
        console.log(`📋 Procesando archivo de unidades: ${filePath}`);
        console.log(`📋 Hoja: "${sheetName}"`);
        console.log(`📋 Total filas: ${sheetData.length}`);
        console.log(`📋 Encabezados encontrados:`, headers);
        const unidades = [];
        let processed = 0;
        let skipped = 0;
        for (let i = 0; i < sheetData.length; i++) {
            const row = sheetData[i];
            const unidad = this.mapToUnidad(row, headers);
            if (unidad) {
                unidades.push(unidad);
                processed++;
            }
            else {
                skipped++;
                if (i < 5) { // Mostrar primeras 5 filas omitidas para debug
                    console.log(`⚠️  Fila ${i + 1} omitida:`, row);
                }
            }
        }
        console.log(`✅ Unidades extraídas: ${processed} procesadas, ${skipped} omitidas`);
        if (unidades.length > 0) {
            console.log(`📋 Ejemplo de unidad extraída:`, unidades[0]);
        }
        return unidades;
    }
    /**
     * Extrae clasificadores desde archivo Excel
     * Equivalente a: CLASIFICADORES = Excel.Workbook(File.Contents(RUTA&"bd\2025_Clasificadores.xlsx"))
     *                = Table.TransformColumnTypes(#"Columnas reordenadas",{{"CLASIFICADOR - SIAF", type text}, {"GENERICA", type text}})
     */
    static async extractClasificadores(filePath) {
        const workbook = await excel_reader_service_1.ExcelReaderService.readWorkbook(filePath);
        const sheetNames = excel_reader_service_1.ExcelReaderService.getSheetNames(workbook);
        console.log(`📋 Procesando archivo de clasificadores: ${filePath}`);
        console.log(`📋 Hojas encontradas:`, sheetNames);
        // Buscar hoja que contenga "clasificador" en el nombre, o usar la primera
        let sheetName = sheetNames.find(name => name.toLowerCase().includes('clasificador')) || sheetNames[0];
        console.log(`📋 Hoja seleccionada: "${sheetName}"`);
        // Para CLASIFICADORES: encabezados en fila 3 (índice 2), datos desde fila 4 (índice 3)
        const headerRow = 2; // Fila 3 en Excel (0-indexed = 2)
        const dataStartRow = 3; // Fila 4 en Excel (0-indexed = 3)
        const headers = excel_reader_service_1.ExcelReaderService.getHeaders(workbook, sheetName, headerRow);
        const worksheet = workbook.Sheets[sheetName];
        console.log(`📋 Fila de encabezados: ${headerRow + 1} (Excel)`);
        console.log(`📋 Fila inicio datos: ${dataStartRow + 1} (Excel)`);
        console.log(`📋 Encabezados encontrados:`, headers.filter(h => h.trim() !== ''));
        // Leer datos manualmente desde dataStartRow usando los encabezados
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        const dataRows = [];
        for (let row = dataStartRow; row <= range.e.r; row++) {
            const rowData = {};
            for (let col = 0; col < headers.length; col++) {
                const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                const cell = worksheet[cellAddress];
                const headerName = headers[col]?.trim();
                if (headerName) {
                    rowData[headerName] = cell ? cell.v : null;
                }
            }
            // Solo agregar si la fila tiene al menos un dato válido
            if (Object.values(rowData).some(v => v !== null && v !== undefined && v !== '')) {
                dataRows.push(rowData);
            }
        }
        console.log(`📋 Total filas de datos encontradas: ${dataRows.length}`);
        const clasificadores = [];
        let processed = 0;
        let skipped = 0;
        for (let i = 0; i < dataRows.length; i++) {
            const row = dataRows[i];
            const clasificador = this.mapToClasificador(row, headers);
            if (clasificador) {
                clasificadores.push(clasificador);
                processed++;
            }
            else {
                skipped++;
                if (i < 5) { // Mostrar primeras 5 filas omitidas para debug
                    console.log(`⚠️  Fila ${i + 1} omitida:`, Object.keys(row));
                }
            }
        }
        console.log(`✅ Clasificadores extraídos: ${processed} procesados, ${skipped} omitidos`);
        if (clasificadores.length > 0) {
            console.log(`📋 Ejemplo de clasificador extraído:`, clasificadores[0]);
        }
        return clasificadores;
    }
    /**
     * Mapea una fila de Excel a Ingreso
     */
    static mapToIngreso(row, headers) {
        try {
            const getValue = (colName) => {
                const index = excel_parser_util_1.ExcelParserUtil.findColumnIndex(headers, colName);
                if (index === -1)
                    return null;
                return excel_parser_util_1.ExcelParserUtil.convertValue(row[headers[index]]);
            };
            const partidaDesc = getValue('PARTIDA_DESC') || getValue('partida_desc') || '';
            const importe = getValue('IMPORTE') || getValue('importe') || 0;
            const descripcion = getValue('DESCRIPCION') || getValue('descripcion') || '';
            if (!partidaDesc || !descripcion || importe === 0) {
                return null; // Datos requeridos faltantes
            }
            return {
                mes: getValue('MES') || getValue('mes') || null,
                fecha: this.parseDate(getValue('FECHA') || getValue('fecha')) || undefined,
                codUnidad: getValue('COD_UNIDAD') || getValue('cod_unidad') || getValue('ID_UNIDADES') || null,
                unidad: getValue('UNIDAD') || getValue('unidad') || null,
                serieComprobantePago: getValue('SERIE COMPROBANTE DE PAGO') || getValue('serie_comprobante') || null,
                tipoComprobante: getValue('TIPO_COMPROBANTE') || getValue('tipo_comprobante') || null,
                nroDocumento: getValue('NRO_DOCUMENTO') || getValue('nro_documento') || null,
                tipoDocumento: getValue('TIPO_DOCUMENTO') || getValue('tipo_documento') || null,
                clasificador: getValue('CLASIFICADOR') || getValue('clasificador') || null,
                partidaDesc: String(partidaDesc),
                importe: Number(importe),
                glosa: getValue('GLOSA') || getValue('glosa') || null,
                descripcion: String(descripcion),
                ff: getValue('FF') || getValue('ff') || null,
                ingEgr: getValue('ING_EGR') || getValue('ing_egr') || null,
            };
        }
        catch (error) {
            console.error('Error mapeando a Ingreso:', error);
            return null;
        }
    }
    /**
     * Mapea una fila de Excel a Egreso
     */
    static mapToEgreso(row, headers) {
        try {
            const getValue = (colName) => {
                const index = excel_parser_util_1.ExcelParserUtil.findColumnIndex(headers, colName);
                if (index === -1)
                    return null;
                return excel_parser_util_1.ExcelParserUtil.convertValue(row[headers[index]]);
            };
            const partidaDesc = getValue('PARTIDA_DESC') || getValue('partida_desc') || '';
            const importe = getValue('IMPORTE') || getValue('importe') || 0;
            const descripcion = getValue('DESCRIPCION') || getValue('descripcion') || '';
            if (!partidaDesc || !descripcion || importe === 0) {
                return null;
            }
            return {
                mes: getValue('MES') || getValue('mes') || null,
                fecha: this.parseDate(getValue('FECHA') || getValue('fecha')) || undefined,
                codUnidad: getValue('COD_UNIDAD') || getValue('cod_unidad') || getValue('ID_UNIDADES') || null,
                unidad: getValue('UNIDAD') || getValue('unidad') || null,
                hRuta: getValue('H. RUTA') || getValue('h_ruta') || null,
                siaf: getValue('SIAF') || getValue('siaf') || null,
                nroDocumento: getValue('NRO_DOCUMENTO') || getValue('nro_documento') || null,
                tipoDocumento: getValue('TIPO_DOCUMENTO') || getValue('tipo_documento') || null,
                clasificador: getValue('CLASIFICADOR') || getValue('clasificador') || null,
                partidaDesc: String(partidaDesc),
                importe: Number(importe),
                proveedor: getValue('PROVEEDOR') || getValue('proveedor') || null,
                glosa: getValue('GLOSA') || getValue('glosa') || null,
                descripcion: String(descripcion),
                ff: getValue('FF') || getValue('ff') || null,
            };
        }
        catch (error) {
            console.error('Error mapeando a Egreso:', error);
            return null;
        }
    }
    /**
     * Mapea una fila de Excel a Unidad
     */
    static mapToUnidad(row, headers) {
        try {
            const getValue = (colName) => {
                const index = excel_parser_util_1.ExcelParserUtil.findColumnIndex(headers, colName);
                if (index === -1)
                    return null;
                return excel_parser_util_1.ExcelParserUtil.convertValue(row[headers[index]]);
            };
            // Buscar COD_UNIDAD o ID_UNIDADES (renombrado)
            // Intentar múltiples variaciones de nombres de columnas
            const codUnidadRaw = getValue('COD_UNIDAD') ||
                getValue('cod_unidad') ||
                getValue('CODUNIDAD') ||
                getValue('codunidad') ||
                getValue('ID_UNIDADES') ||
                getValue('id_unidades') ||
                getValue('ID_UNIDAD') ||
                getValue('id_unidad') ||
                getValue('CODIGO') ||
                getValue('codigo');
            const unidadesRaw = getValue('UNIDADES') ||
                getValue('unidades') ||
                getValue('UNIDAD') ||
                getValue('unidad') ||
                getValue('NOMBRE_UNIDAD') ||
                getValue('nombre_unidad') ||
                getValue('NOMBRE') ||
                getValue('nombre');
            // codUnidad puede ser entero o decimal (ej: 40, 40.1, 46.1)
            // Convertir a string para preservar formato decimal
            let codUnidadStr = null;
            if (codUnidadRaw !== null && codUnidadRaw !== undefined) {
                // Convertir a número primero para validar
                const codUnidadNum = Number(codUnidadRaw);
                if (!isNaN(codUnidadNum) && codUnidadNum > 0) {
                    // Preservar formato original si tiene decimales, sino convertir a entero
                    const strValue = String(codUnidadRaw).trim();
                    codUnidadStr = strValue;
                }
            }
            if (!codUnidadStr) {
                console.warn(`codUnidad inválido: ${codUnidadRaw}, fila omitida`);
                return null;
            }
            if (!unidadesRaw || String(unidadesRaw).trim() === '') {
                console.warn(`unidades vacío para codUnidad ${codUnidadStr}, fila omitida`);
                return null;
            }
            return {
                codUnidad: codUnidadStr, // Guardar como string para preservar decimales
                unidades: String(unidadesRaw).trim(),
            };
        }
        catch (error) {
            console.error('Error mapeando a Unidad:', error);
            return null;
        }
    }
    /**
     * Mapea una fila de Excel a Clasificador
     */
    static mapToClasificador(row, headers) {
        try {
            const getValue = (colName) => {
                const index = excel_parser_util_1.ExcelParserUtil.findColumnIndex(headers, colName);
                if (index === -1)
                    return null;
                return excel_parser_util_1.ExcelParserUtil.convertValue(row[headers[index]]);
            };
            // Buscar CLASIFICADOR-MEF (con guión) o variaciones
            const clasificadorMef = getValue('CLASIFICADOR-MEF') ||
                getValue('CLASIFICADOR_MEF') ||
                getValue('clasificador_mef') ||
                getValue('CLASIFICADOR - MEF') ||
                // Fallback a campos legacy
                getValue('CLASIFICADOR - SIAF') ||
                getValue('CLASIFICADOR_SIAF') ||
                getValue('clasificador_siaf') ||
                getValue('CLASIFICADOR');
            // Buscar DESCRIPCION
            const descripcion = getValue('DESCRIPCION') ||
                getValue('descripcion') ||
                getValue('DESCRIPCIÓN') ||
                getValue('descripción') ||
                // Fallback a campo legacy
                getValue('GENERICA') ||
                getValue('generica');
            if (!clasificadorMef || !descripcion) {
                return null;
            }
            return {
                clasificadorMef: String(clasificadorMef).trim(),
                descripcion: String(descripcion).trim(),
                // Mantener campos legacy para compatibilidad
                clasificadorSiaf: String(clasificadorMef).trim(),
                generica: String(descripcion).trim(),
            };
        }
        catch (error) {
            console.error('Error mapeando a Clasificador:', error);
            return null;
        }
    }
    /**
     * Parsea fecha desde diferentes formatos
     */
    static parseDate(value) {
        if (!value)
            return null;
        if (value instanceof Date) {
            return value;
        }
        if (typeof value === 'number') {
            return excel_parser_util_1.ExcelParserUtil.excelDateToJSDate(value);
        }
        if (typeof value === 'string') {
            const date = new Date(value);
            return isNaN(date.getTime()) ? null : date;
        }
        return null;
    }
}
exports.DataExtractionService = DataExtractionService;
//# sourceMappingURL=data-extraction.service.js.map