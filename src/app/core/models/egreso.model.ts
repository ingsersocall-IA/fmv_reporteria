/**
 * Modelo de Egreso
 * Equivalente a la estructura de datos de egresos extraída desde Excel
 */
export interface Egreso {
  /** Mes del egreso (formato texto) */
  mes: string;
  
  /** Fecha del egreso */
  fecha: Date;
  
  /** Código de la unidad */
  codUnidad: number;
  
  /** Nombre de la unidad */
  unidad: string;
  
  /** H. Ruta (opcional) */
  hRuta?: string;
  
  /** SIAF (opcional) */
  siaf?: string;
  
  /** Número de documento (opcional) */
  nroDocumento?: string;
  
  /** Tipo de documento (opcional) */
  tipoDocumento?: string;
  
  /** Clasificador presupuestario (opcional) */
  clasificador?: string;
  
  /** Descripción de la partida */
  partidaDesc: string;
  
  /** Importe del egreso */
  importe: number;
  
  /** Proveedor (opcional) */
  proveedor?: string;
  
  /** Glosa (opcional) */
  glosa?: string;
  
  /** Descripción de la operación */
  descripcion: string;
  
  /** Campo FF (opcional) */
  ff?: string;
}

