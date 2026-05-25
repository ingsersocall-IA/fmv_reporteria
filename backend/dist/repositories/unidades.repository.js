"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnidadesRepository = void 0;
const database_1 = require("../config/database");
/**
 * Repositorio para operaciones con unidades
 */
class UnidadesRepository {
    /**
     * Guarda múltiples unidades en la base de datos usando batch insert
     */
    static async save(unidades) {
        if (unidades.length === 0) {
            console.log('⚠️  No hay unidades para guardar');
            return;
        }
        console.log(`💾 Guardando ${unidades.length} unidades en batch...`);
        const startTime = Date.now();
        // Limpiar tabla antes de insertar
        await (0, database_1.dbRun)('DELETE FROM unidades');
        // Filtrar y preparar datos válidos
        const validUnidades = [];
        let skipped = 0;
        for (const unidad of unidades) {
            const codUnidadStr = String(unidad.codUnidad || '').trim();
            const unidadesStr = String(unidad.unidades || '').trim();
            // Validar datos
            if (!codUnidadStr || codUnidadStr === '' || codUnidadStr === 'null' || codUnidadStr === 'undefined') {
                skipped++;
                continue;
            }
            if (!unidadesStr || unidadesStr === '') {
                skipped++;
                continue;
            }
            validUnidades.push([codUnidadStr, unidadesStr]);
        }
        // Insertar en batch usando transacción
        if (validUnidades.length > 0) {
            await (0, database_1.dbRunMany)('INSERT OR REPLACE INTO unidades (cod_unidad, unidades) VALUES (?, ?)', validUnidades);
        }
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✅ ${validUnidades.length} unidades guardadas, ${skipped} omitidas en ${duration}s`);
    }
    /**
     * Obtiene todas las unidades
     */
    static async findAll() {
        return (0, database_1.dbAll)('SELECT * FROM unidades ORDER BY cod_unidad');
    }
    /**
     * Obtiene unidad por código
     */
    static async findByCodigo(codigo) {
        const codigoStr = String(codigo);
        const result = await (0, database_1.dbGet)('SELECT * FROM unidades WHERE cod_unidad = ?', [codigoStr]);
        return result ?? null;
    }
    /**
     * Obtiene nombres de unidades únicos (para dropdowns)
     */
    static async getUnidadesNames() {
        const unidades = await (0, database_1.dbAll)('SELECT DISTINCT unidades FROM unidades ORDER BY unidades');
        return unidades.map(u => u.unidades);
    }
    /**
     * Cuenta el número de unidades
     */
    static async count() {
        const result = await (0, database_1.dbGet)('SELECT COUNT(*) as count FROM unidades');
        return result?.count || 0;
    }
}
exports.UnidadesRepository = UnidadesRepository;
//# sourceMappingURL=unidades.repository.js.map