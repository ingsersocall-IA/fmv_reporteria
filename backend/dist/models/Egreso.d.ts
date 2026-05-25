/**
 * Modelo de Egreso
 * Equivalente a la estructura de datos de egresos extraída desde Excel
 */
export interface Egreso {
    id?: number;
    mes?: string;
    fecha?: Date | string;
    codUnidad?: number;
    unidad?: string;
    hRuta?: string;
    siaf?: string;
    nroDocumento?: string;
    tipoDocumento?: string;
    clasificador?: string;
    partidaDesc: string;
    importe: number;
    proveedor?: string;
    glosa?: string;
    descripcion: string;
    ff?: string;
    createdAt?: Date | string;
}
//# sourceMappingURL=Egreso.d.ts.map