import { Clasificador } from '../models';
/**
 * Repositorio para operaciones con clasificadores
 */
export declare class ClasificadoresRepository {
    /**
     * Guarda múltiples clasificadores en la base de datos usando batch insert
     */
    static save(clasificadores: Clasificador[]): Promise<void>;
    /**
     * Obtiene todos los clasificadores
     */
    static findAll(): Promise<Clasificador[]>;
    /**
     * Busca un clasificador por código MEF
     */
    static findByCodigo(codigo: string): Promise<Clasificador | null>;
    /**
     * Cuenta el número de clasificadores
     */
    static count(): Promise<number>;
}
//# sourceMappingURL=clasificadores.repository.d.ts.map