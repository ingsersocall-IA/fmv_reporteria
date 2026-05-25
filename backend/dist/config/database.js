"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbRun = dbRun;
exports.dbGet = dbGet;
exports.dbAll = dbAll;
exports.dbRunMany = dbRunMany;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const DB_PATH = process.env.DB_PATH || './data/fmv_reporteria.db';
const DB_DIR = path_1.default.dirname(DB_PATH);
// Asegurar que el directorio existe
if (!fs_1.default.existsSync(DB_DIR)) {
    fs_1.default.mkdirSync(DB_DIR, { recursive: true });
}
// Crear conexión a la base de datos
const db = new sqlite3_1.default.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error al conectar con la base de datos:', err);
    }
    else {
        console.log('✅ Conectado a SQLite database');
        initializeDatabase();
    }
});
// Variable para rastrear si la inicialización está completa
let dbInitialized = false;
// Inicializar esquema de base de datos de forma secuencial
function initializeDatabase() {
    console.log('🔄 Inicializando base de datos...');
    // Tabla: unidades (primero, porque otras tablas tienen FK hacia ella)
    db.run(`DROP TABLE IF EXISTS unidades`, (err) => {
        if (err) {
            console.error('Error eliminando tabla unidades:', err);
            return;
        }
        db.run(`
      CREATE TABLE unidades (
        cod_unidad TEXT PRIMARY KEY,
        unidades TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
            if (err) {
                console.error('Error al crear tabla unidades:', err);
                return;
            }
            console.log('✅ Tabla unidades creada/verificada');
            // Tabla: ingresos (después de unidades)
            db.run(`
        CREATE TABLE IF NOT EXISTS ingresos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          mes TEXT,
          fecha DATE,
          cod_unidad TEXT,
          unidad TEXT,
          serie_comprobante_pago TEXT,
          tipo_comprobante TEXT,
          nro_documento TEXT,
          tipo_documento TEXT,
          clasificador TEXT,
          partida_desc TEXT NOT NULL,
          importe DECIMAL(10, 2) NOT NULL,
          glosa TEXT,
          descripcion TEXT NOT NULL,
          ff TEXT,
          ing_egr TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (cod_unidad) REFERENCES unidades(cod_unidad)
        )
      `, (err) => {
                if (err) {
                    console.error('Error al crear tabla ingresos:', err);
                    return;
                }
                console.log('✅ Tabla ingresos creada/verificada');
                // Tabla: egresos
                db.run(`
          CREATE TABLE IF NOT EXISTS egresos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mes TEXT,
            fecha DATE,
            cod_unidad TEXT,
            unidad TEXT,
            h_ruta TEXT,
            siaf TEXT,
            nro_documento TEXT,
            tipo_documento TEXT,
            clasificador TEXT,
            partida_desc TEXT NOT NULL,
            importe DECIMAL(10, 2) NOT NULL,
            proveedor TEXT,
            glosa TEXT,
            descripcion TEXT NOT NULL,
            ff TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (cod_unidad) REFERENCES unidades(cod_unidad)
          )
        `, (err) => {
                    if (err) {
                        console.error('Error al crear tabla egresos:', err);
                        return;
                    }
                    console.log('✅ Tabla egresos creada/verificada');
                    // Tabla: clasificadores
                    db.run(`
            CREATE TABLE IF NOT EXISTS clasificadores (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              clasificador_mef TEXT NOT NULL,
              descripcion TEXT NOT NULL,
              clasificador_siaf TEXT,
              generica TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `, (err) => {
                        if (err) {
                            console.error('Error al crear tabla clasificadores:', err);
                            return;
                        }
                        console.log('✅ Tabla clasificadores creada/verificada');
                        // Migración: agregar nuevas columnas si no existen (para bases de datos existentes)
                        db.run(`ALTER TABLE clasificadores ADD COLUMN clasificador_mef TEXT`, () => {
                            // Ignorar error si la columna ya existe
                        });
                        db.run(`ALTER TABLE clasificadores ADD COLUMN descripcion TEXT`, () => {
                            // Ignorar error si la columna ya existe
                        });
                        // Actualizar datos existentes: copiar de campos legacy si las nuevas columnas están vacías
                        db.run(`
              UPDATE clasificadores 
              SET clasificador_mef = COALESCE(clasificador_mef, clasificador_siaf),
                  descripcion = COALESCE(descripcion, generica)
              WHERE clasificador_mef IS NULL OR descripcion IS NULL
            `, () => {
                            // Continuar aunque haya errores
                        });
                        // Crear índices para mejorar rendimiento
                        db.run(`CREATE INDEX IF NOT EXISTS idx_ingresos_unidad ON ingresos(unidad)`, () => { });
                        db.run(`CREATE INDEX IF NOT EXISTS idx_ingresos_fecha ON ingresos(fecha)`, () => { });
                        db.run(`CREATE INDEX IF NOT EXISTS idx_egresos_unidad ON egresos(unidad)`, () => { });
                        db.run(`CREATE INDEX IF NOT EXISTS idx_egresos_fecha ON egresos(fecha)`, () => {
                            // Marcar inicialización como completa
                            dbInitialized = true;
                            console.log('✅ Base de datos completamente inicializada');
                        });
                    });
                });
            });
        });
    });
}
// Función helper para ejecutar queries con promesas
// Función para esperar a que la BD esté inicializada
function waitForInitialization() {
    return new Promise((resolve) => {
        if (dbInitialized) {
            resolve();
            return;
        }
        // Esperar hasta que esté inicializada (máximo 5 segundos)
        const startTime = Date.now();
        const checkInterval = setInterval(() => {
            if (dbInitialized || Date.now() - startTime > 5000) {
                clearInterval(checkInterval);
                resolve();
            }
        }, 100);
    });
}
function dbRun(sql, params = []) {
    return waitForInitialization().then(() => {
        return new Promise((resolve, reject) => {
            db.run(sql, params, (err) => {
                if (err)
                    reject(err);
                else
                    resolve();
            });
        });
    });
}
function dbGet(sql, params = []) {
    return waitForInitialization().then(() => {
        return new Promise((resolve, reject) => {
            db.get(sql, params, (err, row) => {
                if (err)
                    reject(err);
                else
                    resolve(row);
            });
        });
    });
}
function dbAll(sql, params = []) {
    return waitForInitialization().then(() => {
        return new Promise((resolve, reject) => {
            db.all(sql, params, (err, rows) => {
                if (err)
                    reject(err);
                else
                    resolve(rows);
            });
        });
    });
}
// Función para ejecutar múltiples inserts en una transacción (batch)
// Usa prepared statements para mejor rendimiento
function dbRunMany(sql, paramsArray) {
    return waitForInitialization().then(() => {
        return new Promise((resolve, reject) => {
            if (paramsArray.length === 0) {
                resolve();
                return;
            }
            db.serialize(() => {
                db.run('BEGIN TRANSACTION', (beginErr) => {
                    if (beginErr) {
                        reject(beginErr);
                        return;
                    }
                    const stmt = db.prepare(sql);
                    let completed = 0;
                    let hasError = false;
                    for (const params of paramsArray) {
                        stmt.run(params, (err) => {
                            if (err && !hasError) {
                                hasError = true;
                                stmt.finalize();
                                db.run('ROLLBACK', () => {
                                    reject(err);
                                });
                                return;
                            }
                            completed++;
                            if (completed === paramsArray.length && !hasError) {
                                stmt.finalize((finalizeErr) => {
                                    if (finalizeErr) {
                                        db.run('ROLLBACK', () => {
                                            reject(finalizeErr);
                                        });
                                        return;
                                    }
                                    db.run('COMMIT', (commitErr) => {
                                        if (commitErr) {
                                            reject(commitErr);
                                        }
                                        else {
                                            resolve();
                                        }
                                    });
                                });
                            }
                        });
                    }
                });
            });
        });
    });
}
exports.default = db;
//# sourceMappingURL=database.js.map