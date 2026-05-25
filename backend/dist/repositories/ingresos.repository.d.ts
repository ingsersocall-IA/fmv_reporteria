import { Ingreso } from '../models';
/**
 * Repositorio para operaciones con ingresos
 */
export declare class IngresosRepository {
    /**
     * Guarda múltiples ingresos en la base de datos usando batch insert
     */
    static save(ingresos: Ingreso[]): Promise<void>;
    /**
     * Obtiene todos los ingresos con descripción de clasificadores
     */
    static findAll(): Promise<Ingreso[]>;
    /**
     * Obtiene ingresos por unidad (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static findByUnidad(unidad: string): Promise<Ingreso[]>;
    /**
     * Obtiene ingresos por unidad y fecha tope (búsqueda case-insensitive y con trim) con descripción de clasificadores
     */
    static findByUnidadAndDate(unidad: string, fechaTope: Date): Promise<Ingreso[]>;
    /**
     * Cuenta total de ingresos
     */
    static count(): Promise<number>;
}
//# sourceMappingURL=ingresos.repository.d.ts.map