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
exports.ReportGeneratorService = void 0;
const exceljs_1 = require("exceljs");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const ingresos_repository_1 = require("../repositories/ingresos.repository");
const egresos_repository_1 = require("../repositories/egresos.repository");
/**
 * Servicio para generar reportes en Excel
 * Equivalente a BuildReporteIngresos() y BuildReporteEgresos() en VBA
 */
class ReportGeneratorService {
    /**
     * Genera reporte consolidado de Ingresos por Unidades
     * Equivalente a BuildReporteIngresos() en VBA
     */
    static async generateConsolidadoIngresos() {
        console.log('📊 Generando reporte consolidado de Ingresos...');
        // Obtener datos de la base de datos
        const ingresos = await ingresos_repository_1.IngresosRepository.findAll();
        if (ingresos.length === 0) {
            throw new Error('No hay datos de ingresos para generar el reporte');
        }
        // Log para depuración
        if (ingresos.length > 0) {
            const ejemplo = ingresos[0];
            console.log(`📊 Ejemplo de ingreso en reporte:`, {
                clasificador: ejemplo.clasificador,
                partidaDesc: ejemplo.partidaDesc,
                tienePartidaDesc: !!ejemplo.partidaDesc
            });
        }
        // Agrupar por unidad y ordenar
        const ingresosPorUnidad = this.groupByUnidad(ingresos);
        const unidadesOrdenadas = Object.keys(ingresosPorUnidad).sort();
        // Crear workbook
        const workbook = new exceljs_1.Workbook();
        const worksheet = workbook.addWorksheet('REPORTE_INGRESOS');
        // Configurar fuente general (se aplica por celda)
        let outRow = 1;
        // Título
        worksheet.mergeCells(`A${outRow}:D${outRow}`);
        const titleCell = worksheet.getCell(`A${outRow}`);
        titleCell.value = 'FAC. MEDICINA VETERINARIA - INGRESOS POR UNIDADES';
        titleCell.font = { name: 'Arial', size: 14, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
        titleCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_VINO) }
        };
        titleCell.font = { ...titleCell.font, color: { argb: 'FFFFFFFF' } };
        outRow = 3;
        // Construir reporte por unidades
        for (const unidad of unidadesOrdenadas) {
            const unidadIngresos = ingresosPorUnidad[unidad];
            const startBlockRow = outRow;
            // Subtítulo unidad
            worksheet.mergeCells(`A${outRow}:D${outRow}`);
            const unidadCell = worksheet.getCell(`A${outRow}`);
            unidadCell.value = unidad;
            unidadCell.font = { name: 'Arial', size: 13, bold: true };
            unidadCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: this.rgbToHex(this.C_AZUL) }
            };
            unidadCell.font = { ...unidadCell.font, color: { argb: 'FFFFFFFF' } };
            outRow++;
            // Encabezados detalle
            worksheet.getCell(`A${outRow}`).value = 'Partida del Ingreso';
            worksheet.getCell(`B${outRow}`).value = 'Importe';
            worksheet.getCell(`C${outRow}`).value = 'Descripción de la operación';
            worksheet.getCell(`D${outRow}`).value = 'Mes';
            const headerRange = worksheet.getRow(outRow);
            headerRange.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: this.rgbToHex(this.C_GRIS) }
            };
            headerRange.font = { bold: true };
            outRow++;
            let total = 0;
            // Detalle por unidad
            for (const ingreso of unidadIngresos) {
                worksheet.getCell(`A${outRow}`).value = ingreso.partidaDesc || '';
                worksheet.getCell(`B${outRow}`).value = ingreso.importe || 0;
                worksheet.getCell(`C${outRow}`).value = ingreso.descripcion || '';
                worksheet.getCell(`D${outRow}`).value = ingreso.mes || '';
                total += Number(ingreso.importe) || 0;
                outRow++;
            }
            // Total unidad
            worksheet.getCell(`A${outRow}`).value = `TOTAL ${unidad}`;
            worksheet.getCell(`B${outRow}`).value = total;
            worksheet.getCell(`B${outRow}`).numFmt = '#,##0.00';
            worksheet.getCell(`B${outRow}`).alignment = { horizontal: 'right' };
            const totalRange = worksheet.getRow(outRow);
            totalRange.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: this.rgbToHex(this.C_DORADO) }
            };
            totalRange.font = { bold: true };
            // Aplicar bordes al bloque
            this.applyBlockBorders(worksheet, startBlockRow, outRow, 1, 4);
            // Separador visual
            outRow++;
            const separatorRow = worksheet.getRow(outRow);
            separatorRow.getCell(1).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(2).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(3).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(4).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            outRow++;
        }
        // Formato general
        worksheet.getColumn(1).width = 45;
        worksheet.getColumn(2).width = 12;
        worksheet.getColumn(3).width = 60;
        worksheet.getColumn(4).width = 12;
        worksheet.getColumn(2).numFmt = '#,##0.00';
        worksheet.getColumn(2).alignment = { horizontal: 'right' };
        // Configuración de impresión
        worksheet.pageSetup = {
            orientation: 'portrait',
            paperSize: 9, // A4
            margins: {
                left: 0.3,
                right: 0.3,
                top: 0.5,
                bottom: 0.5,
                header: 0.3,
                footer: 0.3
            },
            fitToPage: true,
            fitToWidth: 1,
            fitToHeight: 0,
            printTitlesRow: '1:1'
        };
        // Guardar archivo
        const reportsDir = path.resolve(__dirname, '../../reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        const fileName = `REPORTE_IngresosPorUnidades_${Date.now()}.xlsx`;
        const filePath = path.join(reportsDir, fileName);
        await workbook.xlsx.writeFile(filePath);
        console.log(`✅ Reporte guardado en: ${filePath}`);
        return filePath;
    }
    /**
     * Genera reporte consolidado de Egresos por Unidades
     * Equivalente a BuildReporteEgresos() en VBA
     */
    static async generateConsolidadoEgresos() {
        console.log('📊 Generando reporte consolidado de Egresos...');
        const egresos = await egresos_repository_1.EgresosRepository.findAll();
        if (egresos.length === 0) {
            throw new Error('No hay datos de egresos para generar el reporte');
        }
        // Log para depuración
        if (egresos.length > 0) {
            const ejemplo = egresos[0];
            console.log(`📊 Ejemplo de egreso en reporte:`, {
                clasificador: ejemplo.clasificador,
                partidaDesc: ejemplo.partidaDesc,
                tienePartidaDesc: !!ejemplo.partidaDesc
            });
        }
        const egresosPorUnidad = this.groupEgresosByUnidad(egresos);
        const unidadesOrdenadas = Object.keys(egresosPorUnidad).sort();
        const workbook = new exceljs_1.Workbook();
        const worksheet = workbook.addWorksheet('REPORTE_EGRESOS');
        // Configurar fuente general (se aplica por celda)
        let outRow = 1;
        // Título
        worksheet.mergeCells(`A${outRow}:E${outRow}`);
        const titleCell = worksheet.getCell(`A${outRow}`);
        titleCell.value = 'FAC. MEDICINA VETERINARIA - GASTOS POR UNIDADES';
        titleCell.font = { name: 'Arial', size: 14, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
        titleCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_VINO) }
        };
        titleCell.font = { ...titleCell.font, color: { argb: 'FFFFFFFF' } };
        outRow = 3;
        for (const unidad of unidadesOrdenadas) {
            const unidadEgresos = egresosPorUnidad[unidad];
            const startBlockRow = outRow;
            // Subtítulo unidad
            worksheet.mergeCells(`A${outRow}:E${outRow}`);
            const unidadCell = worksheet.getCell(`A${outRow}`);
            unidadCell.value = unidad;
            unidadCell.font = { name: 'Arial', size: 13, bold: true };
            unidadCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: this.rgbToHex(this.C_AZUL) }
            };
            unidadCell.font = { ...unidadCell.font, color: { argb: 'FFFFFFFF' } };
            outRow++;
            // Encabezados detalle
            worksheet.getCell(`A${outRow}`).value = 'Partida de gasto';
            worksheet.getCell(`B${outRow}`).value = 'Importe';
            worksheet.getCell(`C${outRow}`).value = 'Proveedor';
            worksheet.getCell(`D${outRow}`).value = 'Descripción de la operación';
            worksheet.getCell(`E${outRow}`).value = 'Mes';
            const headerRange = worksheet.getRow(outRow);
            headerRange.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: this.rgbToHex(this.C_GRIS) }
            };
            headerRange.font = { bold: true };
            outRow++;
            let total = 0;
            for (const egreso of unidadEgresos) {
                worksheet.getCell(`A${outRow}`).value = egreso.partidaDesc || '';
                worksheet.getCell(`B${outRow}`).value = egreso.importe || 0;
                worksheet.getCell(`C${outRow}`).value = egreso.proveedor || '';
                worksheet.getCell(`D${outRow}`).value = egreso.descripcion || '';
                worksheet.getCell(`E${outRow}`).value = egreso.mes || '';
                total += Number(egreso.importe) || 0;
                outRow++;
            }
            // Total unidad
            worksheet.mergeCells(`A${outRow}:A${outRow}`);
            worksheet.getCell(`A${outRow}`).value = `TOTAL ${unidad}`;
            worksheet.getCell(`B${outRow}`).value = total;
            worksheet.getCell(`B${outRow}`).numFmt = '#,##0.00';
            worksheet.getCell(`B${outRow}`).alignment = { horizontal: 'right' };
            const totalRange = worksheet.getRow(outRow);
            totalRange.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: this.rgbToHex(this.C_DORADO) }
            };
            totalRange.font = { bold: true };
            this.applyBlockBorders(worksheet, startBlockRow, outRow, 1, 5);
            outRow++;
            const separatorRow = worksheet.getRow(outRow);
            separatorRow.getCell(1).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(2).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(3).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(4).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            separatorRow.getCell(5).border = {
                top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
            };
            outRow++;
        }
        worksheet.getColumn(1).width = 45;
        worksheet.getColumn(2).width = 12;
        worksheet.getColumn(3).width = 28;
        worksheet.getColumn(4).width = 55;
        worksheet.getColumn(5).width = 12;
        worksheet.getColumn(2).numFmt = '#,##0.00';
        worksheet.getColumn(2).alignment = { horizontal: 'right' };
        worksheet.pageSetup = {
            orientation: 'portrait',
            paperSize: 9,
            margins: {
                left: 0.3,
                right: 0.3,
                top: 0.5,
                bottom: 0.5,
                header: 0.3,
                footer: 0.3
            },
            fitToPage: true,
            fitToWidth: 1,
            fitToHeight: 0,
            printTitlesRow: '1:1'
        };
        const reportsDir = path.resolve(__dirname, '../../reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        const fileName = `REPORTE_EgresosPorUnidades_${Date.now()}.xlsx`;
        const filePath = path.join(reportsDir, fileName);
        await workbook.xlsx.writeFile(filePath);
        console.log(`✅ Reporte guardado en: ${filePath}`);
        return filePath;
    }
    /**
     * Agrupa ingresos por unidad
     */
    static groupByUnidad(ingresos) {
        const grouped = {};
        for (const ingreso of ingresos) {
            const unidad = ingreso.unidad || 'Sin unidad';
            if (!grouped[unidad]) {
                grouped[unidad] = [];
            }
            grouped[unidad].push(ingreso);
        }
        // Ordenar cada grupo por mes
        for (const unidad in grouped) {
            grouped[unidad].sort((a, b) => {
                const mesA = a.mes || '';
                const mesB = b.mes || '';
                return mesA.localeCompare(mesB);
            });
        }
        return grouped;
    }
    /**
     * Agrupa egresos por unidad
     */
    static groupEgresosByUnidad(egresos) {
        const grouped = {};
        for (const egreso of egresos) {
            const unidad = egreso.unidad || 'Sin unidad';
            if (!grouped[unidad]) {
                grouped[unidad] = [];
            }
            grouped[unidad].push(egreso);
        }
        for (const unidad in grouped) {
            grouped[unidad].sort((a, b) => {
                const mesA = a.mes || '';
                const mesB = b.mes || '';
                return mesA.localeCompare(mesB);
            });
        }
        return grouped;
    }
    /**
     * Aplica bordes a un bloque de celdas
     * Equivalente a ApplyBlockBorders() en VBA
     */
    static applyBlockBorders(worksheet, startRow, endRow, startCol, endCol) {
        for (let row = startRow; row <= endRow; row++) {
            for (let col = startCol; col <= endCol; col++) {
                const cell = worksheet.getCell(row, col);
                // Bordes internos finos
                cell.border = {
                    ...cell.border,
                    left: { style: 'thin', color: { argb: 'FFC8C8C8' } },
                    right: { style: 'thin', color: { argb: 'FFC8C8C8' } },
                    top: { style: 'thin', color: { argb: 'FFC8C8C8' } },
                    bottom: { style: 'thin', color: { argb: 'FFC8C8C8' } }
                };
                // Bordes externos más marcados
                if (row === startRow) {
                    cell.border = {
                        ...cell.border,
                        top: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
                    };
                }
                if (row === endRow) {
                    cell.border = {
                        ...cell.border,
                        bottom: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
                    };
                }
                if (col === startCol) {
                    cell.border = {
                        ...cell.border,
                        left: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
                    };
                }
                if (col === endCol) {
                    cell.border = {
                        ...cell.border,
                        right: { style: 'medium', color: { argb: this.rgbToHex(this.C_VINO) } }
                    };
                }
            }
        }
    }
    /**
     * Genera reporte individual de Ingresos por unidad
     * Equivalente a BuildReporteUnidad_Ingresos() en VBA
     */
    static async generateIndividualIngresos(unidad, fechaTope) {
        const unidadTrimmed = unidad.trim();
        console.log(`📊 Generando reporte individual de Ingresos para unidad: "${unidadTrimmed}"`);
        if (fechaTope) {
            console.log(`📅 Fecha tope: ${fechaTope.toISOString().split('T')[0]}`);
        }
        // Obtener ingresos de la unidad
        const ingresos = fechaTope
            ? await ingresos_repository_1.IngresosRepository.findByUnidadAndDate(unidadTrimmed, fechaTope)
            : await ingresos_repository_1.IngresosRepository.findByUnidad(unidadTrimmed);
        if (ingresos.length === 0) {
            throw new Error(`No hay datos de ingresos para la unidad "${unidadTrimmed}"`);
        }
        // Crear workbook
        const workbook = new exceljs_1.Workbook();
        const worksheet = workbook.addWorksheet('REPORTE_ING_UNIDAD');
        let outRow = 1;
        // Título
        worksheet.mergeCells(`A${outRow}:D${outRow}`);
        const titleCell = worksheet.getCell(`A${outRow}`);
        titleCell.value = `Fac. Medicina Veterinaria - INGRESOS (${unidadTrimmed})`;
        titleCell.font = { name: 'Arial', size: 14, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
        titleCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_VINO) }
        };
        titleCell.font = { ...titleCell.font, color: { argb: 'FFFFFFFF' } };
        outRow = 3;
        // Subtítulo unidad
        worksheet.mergeCells(`A${outRow}:D${outRow}`);
        const unidadCell = worksheet.getCell(`A${outRow}`);
        unidadCell.value = unidadTrimmed;
        unidadCell.font = { name: 'Arial', size: 13, bold: true };
        unidadCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_AZUL) }
        };
        unidadCell.font = { ...unidadCell.font, color: { argb: 'FFFFFFFF' } };
        outRow++;
        // Encabezados
        worksheet.getCell(`A${outRow}`).value = 'Partida del Ingreso';
        worksheet.getCell(`B${outRow}`).value = 'Importe';
        worksheet.getCell(`C${outRow}`).value = 'Descripción de la operación';
        worksheet.getCell(`D${outRow}`).value = 'Mes';
        const headerRange = worksheet.getRow(outRow);
        headerRange.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_GRIS) }
        };
        headerRange.font = { bold: true };
        outRow++;
        let total = 0;
        // Detalle
        for (const ingreso of ingresos) {
            worksheet.getCell(`A${outRow}`).value = ingreso.partidaDesc || '';
            worksheet.getCell(`B${outRow}`).value = ingreso.importe || 0;
            worksheet.getCell(`C${outRow}`).value = ingreso.descripcion || '';
            worksheet.getCell(`D${outRow}`).value = ingreso.mes || '';
            total += Number(ingreso.importe) || 0;
            outRow++;
        }
        // Total
        worksheet.getCell(`A${outRow}`).value = `TOTAL ${unidad}`;
        worksheet.getCell(`B${outRow}`).value = total;
        worksheet.getCell(`B${outRow}`).numFmt = '#,##0.00';
        worksheet.getCell(`B${outRow}`).alignment = { horizontal: 'right' };
        const totalRange = worksheet.getRow(outRow);
        totalRange.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_DORADO) }
        };
        totalRange.font = { bold: true };
        // Aplicar bordes
        this.applyBlockBorders(worksheet, 3, outRow, 1, 4);
        // Formato
        worksheet.getColumn(1).width = 45;
        worksheet.getColumn(2).width = 12;
        worksheet.getColumn(3).width = 60;
        worksheet.getColumn(4).width = 10;
        worksheet.getColumn(2).numFmt = '#,##0.00';
        worksheet.getColumn(2).alignment = { horizontal: 'right' };
        worksheet.pageSetup = {
            orientation: 'portrait',
            paperSize: 9,
            margins: {
                left: 0.3,
                right: 0.3,
                top: 0.5,
                bottom: 0.5,
                header: 0.3,
                footer: 0.3
            },
            fitToPage: true,
            fitToWidth: 1,
            fitToHeight: 0,
            printTitlesRow: '1:1'
        };
        const reportsDir = path.resolve(__dirname, '../../reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        const fileName = `REPORTE_Ingresos_${unidadTrimmed.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.xlsx`;
        const filePath = path.join(reportsDir, fileName);
        await workbook.xlsx.writeFile(filePath);
        console.log(`✅ Reporte individual de Ingresos guardado en: ${filePath}`);
        return filePath;
    }
    /**
     * Genera reporte individual de Egresos por unidad
     * Equivalente a BuildReporteUnidad_Egresos() en VBA
     */
    static async generateIndividualEgresos(unidad, fechaTope) {
        const unidadTrimmed = unidad.trim();
        console.log(`📊 Generando reporte individual de Egresos para unidad: "${unidadTrimmed}"`);
        if (fechaTope) {
            console.log(`📅 Fecha tope: ${fechaTope.toISOString().split('T')[0]}`);
        }
        // Obtener egresos de la unidad
        const egresos = fechaTope
            ? await egresos_repository_1.EgresosRepository.findByUnidadAndDate(unidadTrimmed, fechaTope)
            : await egresos_repository_1.EgresosRepository.findByUnidad(unidadTrimmed);
        if (egresos.length === 0) {
            throw new Error(`No hay datos de egresos para la unidad "${unidadTrimmed}"`);
        }
        // Crear workbook
        const workbook = new exceljs_1.Workbook();
        const worksheet = workbook.addWorksheet('REPORTE_EGR_UNIDAD');
        let outRow = 1;
        // Título
        worksheet.mergeCells(`A${outRow}:E${outRow}`);
        const titleCell = worksheet.getCell(`A${outRow}`);
        titleCell.value = `Fac. Medicina Veterinaria - GASTOS (${unidadTrimmed})`;
        titleCell.font = { name: 'Arial', size: 14, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
        titleCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_VINO) }
        };
        titleCell.font = { ...titleCell.font, color: { argb: 'FFFFFFFF' } };
        outRow = 3;
        // Subtítulo unidad
        worksheet.mergeCells(`A${outRow}:E${outRow}`);
        const unidadCell = worksheet.getCell(`A${outRow}`);
        unidadCell.value = unidadTrimmed;
        unidadCell.font = { name: 'Arial', size: 13, bold: true };
        unidadCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_AZUL) }
        };
        unidadCell.font = { ...unidadCell.font, color: { argb: 'FFFFFFFF' } };
        outRow++;
        // Encabezados
        worksheet.getCell(`A${outRow}`).value = 'Partida de gasto';
        worksheet.getCell(`B${outRow}`).value = 'Importe';
        worksheet.getCell(`C${outRow}`).value = 'Proveedor';
        worksheet.getCell(`D${outRow}`).value = 'Descripción de la operación';
        worksheet.getCell(`E${outRow}`).value = 'Mes';
        const headerRange = worksheet.getRow(outRow);
        headerRange.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_GRIS) }
        };
        headerRange.font = { bold: true };
        outRow++;
        let total = 0;
        // Detalle
        for (const egreso of egresos) {
            worksheet.getCell(`A${outRow}`).value = egreso.partidaDesc || '';
            worksheet.getCell(`B${outRow}`).value = egreso.importe || 0;
            worksheet.getCell(`C${outRow}`).value = egreso.proveedor || '';
            worksheet.getCell(`D${outRow}`).value = egreso.descripcion || '';
            worksheet.getCell(`E${outRow}`).value = egreso.mes || '';
            total += Number(egreso.importe) || 0;
            outRow++;
        }
        // Total
        worksheet.getCell(`A${outRow}`).value = `TOTAL ${unidad}`;
        worksheet.getCell(`B${outRow}`).value = total;
        worksheet.getCell(`B${outRow}`).numFmt = '#,##0.00';
        worksheet.getCell(`B${outRow}`).alignment = { horizontal: 'right' };
        const totalRange = worksheet.getRow(outRow);
        totalRange.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: this.rgbToHex(this.C_DORADO) }
        };
        totalRange.font = { bold: true };
        // Aplicar bordes
        this.applyBlockBorders(worksheet, 3, outRow, 1, 5);
        // Formato
        worksheet.getColumn(1).width = 45;
        worksheet.getColumn(2).width = 12;
        worksheet.getColumn(3).width = 28;
        worksheet.getColumn(4).width = 55;
        worksheet.getColumn(5).width = 10;
        worksheet.getColumn(2).numFmt = '#,##0.00';
        worksheet.getColumn(2).alignment = { horizontal: 'right' };
        worksheet.pageSetup = {
            orientation: 'portrait',
            paperSize: 9,
            margins: {
                left: 0.3,
                right: 0.3,
                top: 0.5,
                bottom: 0.5,
                header: 0.3,
                footer: 0.3
            },
            fitToPage: true,
            fitToWidth: 1,
            fitToHeight: 0,
            printTitlesRow: '1:1'
        };
        const reportsDir = path.resolve(__dirname, '../../reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        const fileName = `REPORTE_Egresos_${unidadTrimmed.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.xlsx`;
        const filePath = path.join(reportsDir, fileName);
        await workbook.xlsx.writeFile(filePath);
        console.log(`✅ Reporte individual de Egresos guardado en: ${filePath}`);
        return filePath;
    }
    /**
     * Convierte RGB a hex para ExcelJS
     */
    static rgbToHex(rgb) {
        const toHex = (n) => {
            const hex = n.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };
        return `FF${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
    }
}
exports.ReportGeneratorService = ReportGeneratorService;
// Colores corporativos (RGB)
ReportGeneratorService.C_VINO = { r: 128, g: 40, b: 56 };
ReportGeneratorService.C_AZUL = { r: 16, g: 72, b: 97 };
ReportGeneratorService.C_DORADO = { r: 208, g: 176, b: 112 };
ReportGeneratorService.C_GRIS = { r: 242, g: 242, b: 242 };
//# sourceMappingURL=report-generator.service.js.map