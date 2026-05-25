import { Unidad } from '../models';
/**
 * Repositorio para operaciones con unidades
 */
export declare class UnidadesRepository {
    /**
     * Guarda múltiples unidades en la base de datos usando batch insert
     */
    static save(unidades: Unidad[]): Promise<void>;
    /**
     * Obtiene todas las unidades
     */
    static findAll(): Promise<Unidad[]>;
    /**
     * Obtiene unidad por código
     */
    static findByCodigo(codigo: number | string): Promise<Unidad | null>;
    /**
     * Obtiene nombres de unidades únicos (para dropdowns)
     */
    static getUnidadesNames(): Promise<string[]>;
    /**
     * Cuenta el número de unidades
     */
    static count(): Promise<number>;
}
//# sourceMappingURL=unidades.repository.d.ts.map