"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClasificadoresRepository = void 0;
const database_1 = require("../config/database");
/**
 * Repositorio para operaciones con clasificadores
 */
class ClasificadoresRepository {
    /**
     * Guarda múltiples clasificadores en la base de datos usando batch insert
     */
    static async save(clasificadores) {
        if (clasificadores.length === 0) {
            console.log('⚠️  No hay clasificadores para guardar');
            return;
        }
        console.log(`💾 Guardando ${clasificadores.length} clasificadores en batch...`);
        const startTime = Date.now();
        // Limpiar tabla antes de insertar
        await (0, database_1.dbRun)('DELETE FROM clasificadores');
        // Preparar datos para batch insert
        const paramsArray = clasificadores.map(clasificador => [
            clasificador.clasificadorMef || clasificador.clasificadorSiaf || '',
            clasificador.descripcion || clasificador.generica || '',
            clasificador.clasificadorMef || clasificador.clasificadorSiaf || null, // legacy
            clasificador.descripcion || clasificador.generica || null // legacy
        ]);
        // Insertar en batch usando transacción
        await (0, database_1.dbRunMany)('INSERT INTO clasificadores (clasificador_mef, descripcion, clasificador_siaf, generica) VALUES (?, ?, ?, ?)', paramsArray);
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ ${clasificadores.length} clasificadores guardados en ${duration}s`);
    }
    /**
     * Obtiene todos los clasificadores
     */
    static async findAll() {
        return (0, database_1.dbAll)('SELECT * FROM clasificadores ORDER BY clasificador_mef');
    }
    /**
     * Busca un clasificador por código MEF
     */
    static async findByCodigo(codigo) {
        const codigoTrimmed = codigo.trim();
        const result = await (0, database_1.dbGet)('SELECT * FROM clasificadores WHERE TRIM(clasificador_mef) = ? OR TRIM(clasificador_siaf) = ? LIMIT 1', [codigoTrimmed, codigoTrimmed]);
        return result || null;
    }
    /**
     * Cuenta el número de clasificadores
     */
    static async count() {
        const result = await (0, database_1.dbGet)('SELECT COUNT(*) as count FROM clasificadores');
        return result?.count || 0;
    }
}
exports.ClasificadoresRepository = ClasificadoresRepository;
//# sourceMappingURL=clasificadores.repository.js.map