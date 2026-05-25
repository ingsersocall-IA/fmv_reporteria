import { Egreso } from '../models';
/**
 * Repositorio para operaciones con egresos
 */
export declare class EgresosRepository {
    /**
     * Guarda múltiples egresos en la base de datos usando batch insert
     */
    static save(egresos: Egreso[]): Promise<void>;
    /**
     * Obtiene todos los egresos con descripción de clasificadores
     */
    static findAll(): Promise<Egreso[]>;
    /**
     * Obtiene egresos por unidad (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static findByUnidad(unidad: string): Promise<Egreso[]>;
    /**
     * Obtiene egresos por unidad y fecha tope (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static findByUnidadAndDate(unidad: string, fechaTope: Date): Promise<Egreso[]>;
    /**
     * Cuenta total de egresos
     */
    static count(): Promise<number>;
}
//# sourceMappingURL=egresos.repository.d.ts.map