"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EgresosRepository = void 0;
const database_1 = require("../config/database");
/**
 * Repositorio para operaciones con egresos
 */
class EgresosRepository {
    /**
     * Guarda múltiples egresos en la base de datos usando batch insert
     */
    static async save(egresos) {
        if (egresos.length === 0) {
            console.log('⚠️  No hay egresos para guardar');
            return;
        }
        console.log(`💾 Guardando ${egresos.length} egresos en batch...`);
        const startTime = Date.now();
        // Limpiar tabla antes de insertar
        await (0, database_1.dbRun)('DELETE FROM egresos');
        // Preparar datos para batch insert
        const paramsArray = egresos.map(egreso => [
            egreso.mes || null,
            egreso.fecha ? new Date(egreso.fecha).toISOString().split('T')[0] : null,
            egreso.codUnidad ? String(egreso.codUnidad) : null,
            egreso.unidad || null,
            egreso.hRuta || null,
            egreso.siaf || null,
            egreso.nroDocumento || null,
            egreso.tipoDocumento || null,
            egreso.clasificador || null,
            egreso.partidaDesc,
            egreso.importe,
            egreso.proveedor || null,
            egreso.glosa || null,
            egreso.descripcion,
            egreso.ff || null,
        ]);
        // Insertar en batch usando transacción
        await (0, database_1.dbRunMany)(`INSERT INTO egresos (
        mes, fecha, cod_unidad, unidad, h_ruta, siaf,
        nro_documento, tipo_documento, clasificador, partida_desc, importe,
        proveedor, glosa, descripcion, ff
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, paramsArray);
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ ${egresos.length} egresos guardados en ${duration}s`);
    }
    /**
     * Obtiene todos los egresos con descripción de clasificadores
     */
    static async findAll() {
        const query = `
      SELECT 
        e.id,
        e.mes,
        e.fecha,
        e.cod_unidad as codUnidad,
        e.unidad,
        e.h_ruta as hRuta,
        e.siaf,
        e.nro_documento as nroDocumento,
        e.tipo_documento as tipoDocumento,
        e.clasificador,
        COALESCE(c.descripcion, c.generica, e.partida_desc) as partidaDesc,
        e.importe,
        e.proveedor,
        e.glosa,
        e.descripcion,
        e.ff,
        e.created_at as createdAt
      FROM egresos e
      LEFT JOIN clasificadores c ON TRIM(COALESCE(e.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
      ORDER BY e.unidad, e.mes
    `;
        const resultados = await (0, database_1.dbAll)(query);
        // Log para depuración
        if (resultados.length > 0) {
            const ejemplo = resultados[0];
            console.log(`📊 Ejemplo de egreso con JOIN:`, {
                clasificador: ejemplo.clasificador,
                partidaDesc: ejemplo.partidaDesc,
                tieneClasificador: !!ejemplo.clasificador
            });
        }
        return resultados;
    }
    /**
     * Obtiene egresos por unidad (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static async findByUnidad(unidad) {
        const unidadTrimmed = unidad.trim();
        console.log(`🔍 Buscando egresos para unidad: "${unidadTrimmed}"`);
        // Primero intentar búsqueda exacta con JOIN a clasificadores
        let resultados = await (0, database_1.dbAll)(`SELECT 
        e.id,
        e.mes,
        e.fecha,
        e.cod_unidad as codUnidad,
        e.unidad,
        e.h_ruta as hRuta,
        e.siaf,
        e.nro_documento as nroDocumento,
        e.tipo_documento as tipoDocumento,
        e.clasificador,
        COALESCE(c.descripcion, c.generica, e.partida_desc) as partidaDesc,
        e.importe,
        e.proveedor,
        e.glosa,
        e.descripcion,
        e.ff,
        e.created_at as createdAt
      FROM egresos e
      LEFT JOIN clasificadores c ON TRIM(COALESCE(e.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
      WHERE TRIM(e.unidad) = ? 
      ORDER BY e.mes`, [unidadTrimmed]);
        // Si no hay resultados, intentar case-insensitive
        if (resultados.length === 0) {
            resultados = await (0, database_1.dbAll)(`SELECT 
          e.id,
          e.mes,
          e.fecha,
          e.cod_unidad as codUnidad,
          e.unidad,
          e.h_ruta as hRuta,
          e.siaf,
          e.nro_documento as nroDocumento,
          e.tipo_documento as tipoDocumento,
          e.clasificador,
          COALESCE(c.descripcion, c.generica, e.partida_desc) as partidaDesc,
          e.importe,
          e.proveedor,
          e.glosa,
          e.descripcion,
          e.ff,
          e.created_at as createdAt
        FROM egresos e
        LEFT JOIN clasificadores c ON TRIM(COALESCE(e.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
        WHERE LOWER(TRIM(e.unidad)) = LOWER(?) 
        ORDER BY e.mes`, [unidadTrimmed]);
        }
        console.log(`📊 Encontrados ${resultados.length} egresos para unidad "${unidadTrimmed}"`);
        return resultados;
    }
    /**
     * Obtiene egresos por unidad y fecha tope (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static async findByUnidadAndDate(unidad, fechaTope) {
        const unidadTrimmed = unidad.trim();
        const fechaStr = fechaTope.toISOString().split('T')[0];
        console.log(`🔍 Buscando egresos para unidad: "${unidadTrimmed}" hasta fecha: ${fechaStr}`);
        // Primero intentar búsqueda exacta con JOIN a clasificadores
        let resultados = await (0, database_1.dbAll)(`SELECT 
        e.id,
        e.mes,
        e.fecha,
        e.cod_unidad as codUnidad,
        e.unidad,
        e.h_ruta as hRuta,
        e.siaf,
        e.nro_documento as nroDocumento,
        e.tipo_documento as tipoDocumento,
        e.clasificador,
        COALESCE(c.descripcion, c.generica, e.partida_desc) as partidaDesc,
        e.importe,
        e.proveedor,
        e.glosa,
        e.descripcion,
        e.ff,
        e.created_at as createdAt
      FROM egresos e
      LEFT JOIN clasificadores c ON TRIM(COALESCE(e.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
      WHERE TRIM(e.unidad) = ? AND e.fecha <= ? 
      ORDER BY e.fecha`, [unidadTrimmed, fechaStr]);
        // Si no hay resultados, intentar case-insensitive
        if (resultados.length === 0) {
            resultados = await (0, database_1.dbAll)(`SELECT 
          e.id,
          e.mes,
          e.fecha,
          e.cod_unidad as codUnidad,
          e.unidad,
          e.h_ruta as hRuta,
          e.siaf,
          e.nro_documento as nroDocumento,
          e.tipo_documento as tipoDocumento,
          e.clasificador,
          COALESCE(c.descripcion, c.generica, e.partida_desc) as partidaDesc,
          e.importe,
          e.proveedor,
          e.glosa,
          e.descripcion,
          e.ff,
          e.created_at as createdAt
        FROM egresos e
        LEFT JOIN clasificadores c ON TRIM(COALESCE(e.clasificador, '')) = TRIM(COALESCE(c.clasificador_mef, c.clasificador_siaf, ''))
        WHERE LOWER(TRIM(e.unidad)) = LOWER(?) AND e.fecha <= ? 
        ORDER BY e.fecha`, [unidadTrimmed, fechaStr]);
        }
        console.log(`📊 Encontrados ${resultados.length} egresos para unidad "${unidadTrimmed}" hasta ${fechaStr}`);
        return resultados;
    }
    /**
     * Cuenta total de egresos
     */
    static async count() {
        const result = await (0, database_1.dbGet)('SELECT COUNT(*) as count FROM egresos');
        return result?.count || 0;
    }
}
exports.EgresosRepository = EgresosRepository;
//# sourceMappingURL=egresos.repository.js.map