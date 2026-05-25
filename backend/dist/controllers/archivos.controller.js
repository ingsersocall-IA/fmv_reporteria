"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArchivosController = void 0;
const data_extraction_service_1 = require("../services/data-extraction.service");
const ingresos_repository_1 = require("../repositories/ingresos.repository");
const egresos_repository_1 = require("../repositories/egresos.repository");
const unidades_repository_1 = require("../repositories/unidades.repository");
const clasificadores_repository_1 = require("../repositories/clasificadores.repository");
const processing_status_service_1 = require("../services/processing-status.service");
const fs_1 = require("fs");
const path_1 = require("path");
const EXCEL_EXTENSION_REGEX = /\.(xlsx|xls|xlsm)$/i;
function listExcelFiles(directoryPath) {
    if (!(0, fs_1.existsSync)(directoryPath)) {
        return [];
    }
    return (0, fs_1.readdirSync)(directoryPath, { withFileTypes: true })
        .filter((entry) => entry.isFile() && EXCEL_EXTENSION_REGEX.test(entry.name))
        .map((entry) => {
        const fullPath = (0, path_1.join)(directoryPath, entry.name);
        const stats = (0, fs_1.statSync)(fullPath);
        return {
            name: entry.name,
            path: fullPath,
            mtimeMs: stats.mtimeMs
        };
    })
        .sort((a, b) => b.mtimeMs - a.mtimeMs);
}
function pickLatestFile(files, pattern) {
    return files.find((file) => pattern.test(file.name));
}
/**
 * Controlador para manejo de archivos Excel
 * Equivalente a Actualizar_Conexiones_Libro() en VBA
 */
class ArchivosController {
    /**
     * Upload y procesamiento de archivo de Ingresos/Egresos
     * POST /api/archivos/upload-ingresos-egresos
     */
    static async uploadIngresosEgresos(req, res) {
        try {
            if (!req.file) {
                res.status(400).json({ error: 'No se proporcionó archivo' });
                return;
            }
            const filePath = req.file.path;
            console.log(`Procesando archivo: ${filePath}`);
            // Extraer ingresos y egresos
            const ingresos = await data_extraction_service_1.DataExtractionService.extractIngresos(filePath);
            const egresos = await data_extraction_service_1.DataExtractionService.extractEgresos(filePath);
            // Guardar en base de datos
            await ingresos_repository_1.IngresosRepository.save(ingresos);
            await egresos_repository_1.EgresosRepository.save(egresos);
            res.json({
                success: true,
                message: 'Archivo procesado correctamente',
                data: {
                    ingresos: {
                        total: ingresos.length,
                        unidades: [...new Set(ingresos.map(i => i.unidad).filter(Boolean))].length
                    },
                    egresos: {
                        total: egresos.length,
                        unidades: [...new Set(egresos.map(e => e.unidad).filter(Boolean))].length
                    }
                }
            });
        }
        catch (error) {
            console.error('Error procesando ingresos/egresos:', error);
            res.status(500).json({
                error: 'Error al procesar archivo',
                message: error.message
            });
        }
    }
    /**
     * Upload y procesamiento de archivo de Unidades
     * POST /api/archivos/upload-unidades
     */
    static async uploadUnidades(req, res) {
        try {
            if (!req.file) {
                res.status(400).json({ error: 'No se proporcionó archivo' });
                return;
            }
            const filePath = req.file.path;
            console.log(`Procesando archivo de unidades: ${filePath}`);
            const unidades = await data_extraction_service_1.DataExtractionService.extractUnidades(filePath);
            await unidades_repository_1.UnidadesRepository.save(unidades);
            res.json({
                success: true,
                message: 'Archivo de unidades procesado correctamente',
                data: {
                    total: unidades.length
                }
            });
        }
        catch (error) {
            console.error('Error procesando unidades:', error);
            res.status(500).json({
                error: 'Error al procesar archivo',
                message: error.message
            });
        }
    }
    /**
     * Upload y procesamiento de archivo de Clasificadores
     * POST /api/archivos/upload-clasificadores
     */
    static async uploadClasificadores(req, res) {
        try {
            if (!req.file) {
                res.status(400).json({ error: 'No se proporcionó archivo' });
                return;
            }
            const filePath = req.file.path;
            console.log(`Procesando archivo de clasificadores: ${filePath}`);
            const clasificadores = await data_extraction_service_1.DataExtractionService.extractClasificadores(filePath);
            await clasificadores_repository_1.ClasificadoresRepository.save(clasificadores);
            res.json({
                success: true,
                message: 'Archivo de clasificadores procesado correctamente',
                data: {
                    total: clasificadores.length
                }
            });
        }
        catch (error) {
            console.error('Error procesando clasificadores:', error);
            res.status(500).json({
                error: 'Error al procesar archivo',
                message: error.message
            });
        }
    }
    /**
     * Actualizar todos los archivos
     * Equivalente a Actualizar_Conexiones_Libro() en VBA
     * POST /api/archivos/actualizar-todos
     */
    static async actualizarTodos(req, res) {
        try {
            const files = req.files;
            if (!files || files.length === 0) {
                res.status(400).json({ error: 'No se proporcionaron archivos' });
                return;
            }
            const results = {
                ingresos: { total: 0, unidades: 0 },
                egresos: { total: 0, unidades: 0 },
                unidades: { total: 0 },
                clasificadores: { total: 0 }
            };
            // Procesar cada archivo según su nombre
            const fileArray = Array.isArray(files) ? files : [files];
            console.log(`\n🔄 Iniciando procesamiento de ${fileArray.length} archivo(s)...\n`);
            for (let i = 0; i < fileArray.length; i++) {
                const file = fileArray[i];
                const fileName = file.originalname.toLowerCase();
                console.log(`\n📁 [${i + 1}/${fileArray.length}] Procesando: ${file.originalname}`);
                try {
                    if (fileName.includes('ingresos') || fileName.includes('egresos') || fileName.includes('formulario')) {
                        console.log(`  → Detectado como archivo de Ingresos/Egresos`);
                        // Extraer ingresos
                        console.log(`  → Extrayendo ingresos...`);
                        const ingresos = await data_extraction_service_1.DataExtractionService.extractIngresos(file.path);
                        console.log(`  ✅ Ingresos extraídos: ${ingresos.length}`);
                        // Extraer egresos
                        console.log(`  → Extrayendo egresos...`);
                        const egresos = await data_extraction_service_1.DataExtractionService.extractEgresos(file.path);
                        console.log(`  ✅ Egresos extraídos: ${egresos.length}`);
                        // Guardar en base de datos
                        console.log(`  → Guardando ingresos en base de datos...`);
                        await ingresos_repository_1.IngresosRepository.save(ingresos);
                        console.log(`  ✅ Ingresos guardados`);
                        console.log(`  → Guardando egresos en base de datos...`);
                        await egresos_repository_1.EgresosRepository.save(egresos);
                        console.log(`  ✅ Egresos guardados`);
                        results.ingresos.total = ingresos.length;
                        results.ingresos.unidades = [...new Set(ingresos.map(i => i.unidad).filter(Boolean))].length;
                        results.egresos.total = egresos.length;
                        results.egresos.unidades = [...new Set(egresos.map(e => e.unidad).filter(Boolean))].length;
                    }
                    else if (fileName.includes('unidades')) {
                        console.log(`  → Detectado como archivo de Unidades`);
                        console.log(`  → Extrayendo unidades...`);
                        const unidades = await data_extraction_service_1.DataExtractionService.extractUnidades(file.path);
                        console.log(`  ✅ Unidades extraídas: ${unidades.length}`);
                        console.log(`  → Guardando unidades en base de datos...`);
                        await unidades_repository_1.UnidadesRepository.save(unidades);
                        console.log(`  ✅ Unidades guardadas`);
                        results.unidades.total = unidades.length;
                    }
                    else if (fileName.includes('clasificadores') || fileName.includes('2025')) {
                        console.log(`  → Detectado como archivo de Clasificadores (${file.originalname})`);
                        console.log(`  → Extrayendo clasificadores desde archivo separado...`);
                        const clasificadores = await data_extraction_service_1.DataExtractionService.extractClasificadores(file.path);
                        console.log(`  ✅ Clasificadores extraídos: ${clasificadores.length}`);
                        if (clasificadores.length > 0) {
                            console.log(`  → Guardando clasificadores en base de datos...`);
                            await clasificadores_repository_1.ClasificadoresRepository.save(clasificadores);
                            console.log(`  ✅ Clasificadores guardados: ${clasificadores.length} registros`);
                            results.clasificadores.total = clasificadores.length;
                        }
                        else {
                            console.warn(`  ⚠️  No se extrajeron clasificadores del archivo`);
                        }
                    }
                    else {
                        console.log(`  ⚠️  Archivo no reconocido, omitido`);
                    }
                }
                catch (fileError) {
                    console.error(`  ❌ Error procesando archivo ${file.originalname}:`, fileError.message);
                    console.error(`  Stack:`, fileError.stack);
                    // Continuar con el siguiente archivo
                }
            }
            console.log(`\n✅ Procesamiento completado!\n`);
            res.json({
                success: true,
                message: 'Todos los archivos han sido procesados correctamente',
                data: results
            });
        }
        catch (error) {
            console.error('Error actualizando todos:', error);
            res.status(500).json({
                error: 'Error al procesar archivos',
                message: error.message
            });
        }
    }
    /**
     * Carga automática desde carpetas locales predeterminadas
     * Equivalente a actualizar conexiones desde rutas fijas (data y BD)
     * POST /api/archivos/cargar-desde-carpetas
     */
    static async cargarDesdeCarpetas(_req, res) {
        try {
            const dataDir = process.env.DATA_DIR || 'D:\\ProyectoKevin\\data';
            const bdDir = process.env.BD_DIR || 'D:\\ProyectoKevin\\bd';
            const dataFiles = listExcelFiles(dataDir);
            const bdFiles = listExcelFiles(bdDir);
            const ingresosEgresosFile = pickLatestFile(dataFiles, /(ingresos|egresos|formulario)/i) || dataFiles[0];
            const unidadesFile = pickLatestFile(bdFiles, /unidades/i);
            const clasificadoresFile = pickLatestFile(bdFiles, /(clasificadores|202\d)/i);
            if (!ingresosEgresosFile && !unidadesFile && !clasificadoresFile) {
                res.status(400).json({
                    error: 'No se encontraron archivos válidos en las carpetas configuradas.',
                    message: `Revisa ${dataDir} y ${bdDir}`
                });
                return;
            }
            const results = {
                ingresos: { total: 0, unidades: 0 },
                egresos: { total: 0, unidades: 0 },
                unidades: { total: 0 },
                clasificadores: { total: 0 },
                archivosUsados: {
                    ingresosEgresos: ingresosEgresosFile?.path || null,
                    unidades: unidadesFile?.path || null,
                    clasificadores: clasificadoresFile?.path || null
                }
            };
            if (ingresosEgresosFile) {
                console.log(`📁 Procesando Ingresos/Egresos desde: ${ingresosEgresosFile.path}`);
                const ingresos = await data_extraction_service_1.DataExtractionService.extractIngresos(ingresosEgresosFile.path);
                const egresos = await data_extraction_service_1.DataExtractionService.extractEgresos(ingresosEgresosFile.path);
                await ingresos_repository_1.IngresosRepository.save(ingresos);
                await egresos_repository_1.EgresosRepository.save(egresos);
                results.ingresos.total = ingresos.length;
                results.ingresos.unidades = [...new Set(ingresos.map((item) => item.unidad).filter(Boolean))].length;
                results.egresos.total = egresos.length;
                results.egresos.unidades = [...new Set(egresos.map((item) => item.unidad).filter(Boolean))].length;
            }
            if (unidadesFile) {
                console.log(`📁 Procesando Unidades desde: ${unidadesFile.path}`);
                const unidades = await data_extraction_service_1.DataExtractionService.extractUnidades(unidadesFile.path);
                await unidades_repository_1.UnidadesRepository.save(unidades);
                results.unidades.total = unidades.length;
            }
            if (clasificadoresFile) {
                console.log(`📁 Procesando Clasificadores desde: ${clasificadoresFile.path}`);
                const clasificadores = await data_extraction_service_1.DataExtractionService.extractClasificadores(clasificadoresFile.path);
                await clasificadores_repository_1.ClasificadoresRepository.save(clasificadores);
                results.clasificadores.total = clasificadores.length;
            }
            res.json({
                success: true,
                message: 'Carga automática completada desde carpetas predeterminadas.',
                data: results
            });
        }
        catch (error) {
            console.error('Error en carga automática desde carpetas:', error);
            res.status(500).json({
                error: 'Error al cargar desde carpetas predeterminadas',
                message: error.message
            });
        }
    }
    /**
     * Obtener estado de los datos cargados
     * GET /api/archivos/estado
     */
    static async getEstado(_req, res) {
        try {
            console.log('📊 Consultando estado de datos...');
            const [ingresosCount, egresosCount, unidadesCount, clasificadoresCount] = await Promise.all([
                ingresos_repository_1.IngresosRepository.count(),
                egresos_repository_1.EgresosRepository.count(),
                unidades_repository_1.UnidadesRepository.count(),
                clasificadores_repository_1.ClasificadoresRepository.count()
            ]);
            console.log('📊 Conteos obtenidos:', {
                ingresos: ingresosCount,
                egresos: egresosCount,
                unidades: unidadesCount,
                clasificadores: clasificadoresCount
            });
            // Verificar que todos los datos estén cargados
            // Consideramos cargados si hay al menos algunos datos en cada categoría
            const datosCargados = ingresosCount > 0 &&
                egresosCount > 0 &&
                unidadesCount > 0 &&
                clasificadoresCount > 0;
            console.log('📊 Estado calculado:', {
                datosCargados,
                tieneIngresos: ingresosCount > 0,
                tieneEgresos: egresosCount > 0,
                tieneUnidades: unidadesCount > 0,
                tieneClasificadores: clasificadoresCount > 0
            });
            // Obtener estado del procesamiento
            const processingStatus = processing_status_service_1.processingStatusService.getStatus();
            res.json({
                success: true,
                data: {
                    ingresos: ingresosCount,
                    egresos: egresosCount,
                    unidades: unidadesCount,
                    clasificadores: clasificadoresCount,
                    datosCargados: datosCargados,
                    // Información adicional para validación
                    validacion: {
                        tieneIngresos: ingresosCount > 0,
                        tieneEgresos: egresosCount > 0,
                        tieneUnidades: unidadesCount > 0,
                        tieneClasificadores: clasificadoresCount > 0,
                        completo: datosCargados
                    },
                    // Estado del procesamiento actual
                    procesamiento: processingStatus.status === 'processing' ? {
                        enProceso: true,
                        progreso: processingStatus.progress,
                        mensaje: processingStatus.message
                    } : {
                        enProceso: false
                    }
                }
            });
        }
        catch (error) {
            console.error('❌ Error obteniendo estado:', error);
            res.status(500).json({
                error: 'Error al obtener estado',
                message: error.message
            });
        }
    }
    /**
     * Obtener estado del procesamiento actual
     * GET /api/archivos/estado-procesamiento
     */
    static async getEstadoProcesamiento(_req, res) {
        try {
            const status = processing_status_service_1.processingStatusService.getStatus();
            res.json({
                success: true,
                data: status
            });
        }
        catch (error) {
            console.error('Error obteniendo estado de procesamiento:', error);
            res.status(500).json({
                error: 'Error al obtener estado de procesamiento',
                message: error.message
            });
        }
    }
}
exports.ArchivosController = ArchivosController;
//# sourceMappingURL=archivos.controller.js.map
