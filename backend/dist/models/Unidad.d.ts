/**
 * Modelo de Unidad
 * Equivalente a BD_Unidades (catálogo de unidades organizacionales)
 * codUnidad puede ser número entero o decimal (ej: 40, 40.1, 46.1)
 */
export interface Unidad {
    codUnidad: number | string;
    unidades: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
}
//# sourceMappingURL=Unidad.d.ts.map