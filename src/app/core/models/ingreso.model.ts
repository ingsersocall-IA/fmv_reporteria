/**
 * Modelo de Ingreso
 * Equivalente a la estructura de datos de ingresos extraída desde Excel
 */
export interface Ingreso {
  /** Mes del ingreso (formato texto) */
  mes: string;
  
  /** Fecha del ingreso */
  fecha: Date;
  
  /** Código de la unidad */
  codUnidad: number;
  
  /** Nombre de la unidad */
  unidad: string;
  
  /** Serie del comprobante de pago (opcional) */
  serieComprobantePago?: string;
  
  /** Tipo de comprobante (opcional) */
  tipoComprobante?: string;
  
  /** Número de documento (opcional) */
  nroDocumento?: string;
  
  /** Tipo de documento (opcional) */
  tipoDocumento?: string;
  
  /** Clasificador presupuestario (opcional) */
  clasificador?: string;
  
  /** Descripción de la partida */
  partidaDesc: string;
  
  /** Importe del ingreso */
  importe: number;
  
  /** Glosa (opcional) */
  glosa?: string;
  
  /** Descripción de la operación */
  descripcion: string;
  
  /** Campo FF (opcional) */
  ff?: string;
  
  /** Identificador Ingreso/Egreso (opcional) */
  ingEgr?: string;
}

