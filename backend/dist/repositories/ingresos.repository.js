"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IngresosRepository = void 0;
const database_1 = require("../config/database");
/**
 * Repositorio para operaciones con ingresos
 */
class IngresosRepository {
    /**
     * Guarda múltiples ingresos en la base de datos usando batch insert
     */
    static async save(ingresos) {
        if (ingresos.length === 0) {
            console.log('⚠️  No hay ingresos para guardar');
            return;
        }
        console.log(`💾 Guardando ${ingresos.length} ingresos en batch...`);
        const startTime = Date.now();
        // Limpiar tabla antes de insertar (equivalente a actualizar conexiones)
        await (0, database_1.dbRun)('DELETE FROM ingresos');
        // Preparar datos para batch insert
        const paramsArray = ingresos.map(ingreso => [
            ingreso.mes || null,
            ingreso.fecha ? new Date(ingreso.fecha).toISOString().split('T')[0] : null,
            ingreso.codUnidad ? String(ingreso.codUnidad) : null,
            ingreso.unidad || null,
            ingreso.serieComprobantePago || null,
            ingreso.tipoComprobante || null,
            ingreso.nroDocumento || null,
            ingreso.tipoDocumento || null,
            ingreso.clasificador || null,
            ingreso.partidaDesc,
            ingreso.importe,
            ingreso.glosa || null,
            ingreso.descripcion,
            ingreso.ff || null,
            ingreso.ingEgr || null,
        ]);
        // Insertar en batch usando transacción
        await (0, database_1.dbRunMany)(`INSERT INTO ingresos (
        mes, fecha, cod_unidad, unidad, serie_comprobante_pago, tipo_comprobante,
        nro_documento, tipo_documento, clasificador, partida_desc, importe,
        glosa, descripcion, ff, ing_egr
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, paramsArray);
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ ${ingresos.length} ingresos guardados en ${duration}s`);
    }
    /**
     * Obtiene todos los ingresos con descripción de clasificadores
     */
    static async findAll() {
        const query = `
      SELECT 
        i.id,
        i.mes,
        i.fecha,
        i.cod_unidad as codUnidad,
        i.unidad,
        i.serie_comprobante_pago as serieComprobantePago,
        i.tipo_comprobante as tipoComprobante,
        i.nro_documento as nroDocumento,
        i.tipo_documento as tipoDocumento,
        i.clasificador,
        COALESCE(c.descripcion, c.generica, i.partida_desc) as partidaDesc,
        i.importe,
        i.glosa,
        i.descripcion,
        i.ff,
        i.ing_egr as ingEgr,
        i.created_at as createdAt
      FROM ingresos i
      LEFT JOIN clasificadores c ON TRIM(COALESCE(i.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
      ORDER BY i.unidad, i.mes
    `;
        const resultados = await (0, database_1.dbAll)(query);
        // Log para depuración
        if (resultados.length > 0) {
            const ejemplo = resultados[0];
            console.log(`📊 Ejemplo de ingreso con JOIN:`, {
                clasificador: ejemplo.clasificador,
                partidaDesc: ejemplo.partidaDesc,
                tieneClasificador: !!ejemplo.clasificador
            });
        }
        return resultados;
    }
    /**
     * Obtiene ingresos por unidad (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static async findByUnidad(unidad) {
        const unidadTrimmed = unidad.trim();
        console.log(`🔍 Buscando ingresos para unidad: "${unidadTrimmed}"`);
        // Primero intentar búsqueda exacta con JOIN a clasificadores
        let resultados = await (0, database_1.dbAll)(`SELECT 
        i.id,
        i.mes,
        i.fecha,
        i.cod_unidad as codUnidad,
        i.unidad,
        i.serie_comprobante_pago as serieComprobantePago,
        i.tipo_comprobante as tipoComprobante,
        i.nro_documento as nroDocumento,
        i.tipo_documento as tipoDocumento,
        i.clasificador,
        COALESCE(c.descripcion, c.generica, i.partida_desc) as partidaDesc,
        i.importe,
        i.glosa,
        i.descripcion,
        i.ff,
        i.ing_egr as ingEgr,
        i.created_at as createdAt
      FROM ingresos i
      LEFT JOIN clasificadores c ON TRIM(COALESCE(i.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
      WHERE TRIM(i.unidad) = ? 
      ORDER BY i.mes`, [unidadTrimmed]);
        // Si no hay resultados, intentar case-insensitive
        if (resultados.length === 0) {
            resultados = await (0, database_1.dbAll)(`SELECT 
          i.id,
          i.mes,
          i.fecha,
          i.cod_unidad as codUnidad,
          i.unidad,
          i.serie_comprobante_pago as serieComprobantePago,
          i.tipo_comprobante as tipoComprobante,
          i.nro_documento as nroDocumento,
          i.tipo_documento as tipoDocumento,
          i.clasificador,
          COALESCE(c.descripcion, c.generica, i.partida_desc) as partidaDesc,
          i.importe,
          i.glosa,
          i.descripcion,
          i.ff,
          i.ing_egr as ingEgr,
          i.created_at as createdAt
        FROM ingresos i
        LEFT JOIN clasificadores c ON TRIM(COALESCE(i.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
        WHERE LOWER(TRIM(i.unidad)) = LOWER(?) 
        ORDER BY i.mes`, [unidadTrimmed]);
        }
        console.log(`📊 Encontrados ${resultados.length} ingresos para unidad "${unidadTrimmed}"`);
        return resultados;
    }
    /**
     * Obtiene ingresos por unidad y fecha tope (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static async findByUnidadAndDate(unidad, fechaTope) {
        const unidadTrimmed = unidad.trim();
        const fechaStr = fechaTope.toISOString().split('T')[0];
        console.log(`🔍 Buscando ingresos para unidad: "${unidadTrimmed}" hasta fecha: ${fechaStr}`);
        // Primero intentar búsqueda exacta con JOIN a clasificadores
        let resultados = await (0, database_1.dbAll)(`SELECT 
        i.id,
        i.mes,
        i.fecha,
        i.cod_unidad as codUnidad,
        i.unidad,
        i.serie_comprobante_pago as serieComprobantePago,
        i.tipo_comprobante as tipoComprobante,
        i.nro_documento as nroDocumento,
        i.tipo_documento as tipoDocumento,
        i.clasificador,
        COALESCE(c.descripcion, c.generica, i.partida_desc) as partidaDesc,
        i.importe,
        i.glosa,
        i.descripcion,
        i.ff,
        i.ing_egr as ingEgr,
        i.created_at as createdAt
      FROM ingresos i
      LEFT JOIN clasificadores c ON TRIM(COALESCE(i.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
      WHERE TRIM(i.unidad) = ? AND i.fecha <= ? 
      ORDER BY i.fecha`, [unidadTrimmed, fechaStr]);
        // Si no hay resultados, intentar case-insensitive
        if (resultados.length === 0) {
            resultados = await (0, database_1.dbAll)(`SELECT 
          i.id,
          i.mes,
          i.fecha,
          i.cod_unidad as codUnidad,
          i.unidad,
          i.serie_comprobante_pago as serieComprobantePago,
          i.tipo_comprobante as tipoComprobante,
          i.nro_documento as nroDocumento,
          i.tipo_documento as tipoDocumento,
          i.clasificador,
          COALESCE(c.descripcion, c.generica, i.partida_desc) as partidaDesc,
          i.importe,
          i.glosa,
          i.descripcion,
          i.ff,
          i.ing_egr as ingEgr,
          i.created_at as createdAt
        FROM ingresos i
        LEFT JOIN clasificadores c ON TRIM(COALESCE(i.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
        WHERE LOWER(TRIM(i.unidad)) = LOWER(?) AND i.fecha <= ? 
        ORDER BY i.fecha`, [unidadTrimmed, fechaStr]);
        }
        console.log(`📊 Encontrados ${resultados.length} ingresos para unidad "${unidadTrimmed}" hasta ${fechaStr}`);
        return resultados;
    }
    /**
     * Cuenta total de ingresos
     */
    static async count() {
        const result = await (0, database_1.dbGet)('SELECT COUNT(*) as count FROM ingresos');
        return result?.count || 0;
    }
}
exports.IngresosRepository = IngresosRepository;
//# sourceMappingURL=ingresos.repository.js.map