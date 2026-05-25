import sqlite3 from 'sqlite3';
declare const db: sqlite3.Database;
export declare function dbRun(sql: string, params?: any[]): Promise<void>;
export declare function dbGet<T>(sql: string, params?: any[]): Promise<T | undefined>;
export declare function dbAll<T>(sql: string, params?: any[]): Promise<T[]>;
export declare function dbRunMany(sql: string, paramsArray: any[][]): Promise<void>;
export default db;
//# sourceMappingURL=database.d.ts.map