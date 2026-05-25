/**
 * Modelo de Ingreso
 * Equivalente a la estructura de datos de ingresos extraída desde Excel
 */
export interface Ingreso {
    id?: number;
    mes?: string;
    fecha?: Date | string;
    codUnidad?: number;
    unidad?: string;
    serieComprobantePago?: string;
    tipoComprobante?: string;
    nroDocumento?: string;
    tipoDocumento?: string;
    clasificador?: string;
    partidaDesc: string;
    importe: number;
    glosa?: string;
    descripcion: string;
    ff?: string;
    ingEgr?: string;
    createdAt?: Date | string;
}
//# sourceMappingURL=Ingreso.d.ts.map