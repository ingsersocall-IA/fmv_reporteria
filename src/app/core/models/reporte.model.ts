import { Ingreso } from './ingreso.model';
import { Egreso } from './egreso.model';

/**
 * Modelo de Reporte Consolidado
 * Estructura para reportes agrupados por unidad
 */
export interface ReporteConsolidado {
  /** Título del reporte */
  titulo: string;
  
  /** Grupos de datos por unidad */
  grupos: GrupoUnidad[];
  
  /** Total general del reporte */
  totalGeneral: number;
}

/**
 * Grupo de datos por unidad
 */
export interface GrupoUnidad {
  /** Nombre de la unidad */
  unidad: string;
  
  /** Items del grupo */
  items: ReporteItem[];
  
  /** Total del grupo */
  total: number;
}

/**
 * Item individual del reporte
 */
export interface ReporteItem {
  /** Partida de ingreso/gasto */
  partida: string;
  
  /** Importe */
  importe: number;
  
  /** Descripción de la operación */
  descripcion: string;
  
  /** Mes (opcional) */
  mes?: string;
  
  /** Proveedor (solo para egresos, opcional) */
  proveedor?: string;
}

/**
 * Modelo de Reporte Individual
 * Estructura para reportes de una unidad específica
 */
export interface ReporteIndividual {
  /** Título del reporte */
  titulo: string;
  
  /** Unidad del reporte */
  unidad: string;
  
  /** Items del reporte */
  items: ReporteItem[];
  
  /** Total del reporte */
  total: number;
  
  /** Fecha tope de filtrado (opcional) */
  fechaTope?: Date;
}

/**
 * Tipo combinado de Ingreso o Egreso
 */
export type IngresoEgreso = Ingreso | Egreso;

