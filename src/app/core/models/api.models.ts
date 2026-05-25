export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface ValidacionEstado {
  tieneIngresos: boolean;
  tieneEgresos: boolean;
  tieneUnidades: boolean;
  tieneClasificadores: boolean;
  completo: boolean;
}

export interface EstadoProcesamiento {
  enProceso: boolean;
  progreso?: number;
  mensaje?: string;
}

export interface EstadoData {
  ingresos: number;
  egresos: number;
  unidades: number;
  clasificadores: number;
  datosCargados: boolean;
  validacion: ValidacionEstado;
  procesamiento: EstadoProcesamiento;
}

export interface UploadResumen {
  total: number;
  unidades?: number;
}

export interface ActualizarTodosData {
  ingresos: UploadResumen;
  egresos: UploadResumen;
  unidades: UploadResumen;
  clasificadores: UploadResumen;
}

export interface ReportesSugerencias {
  unidadGeneral: string;
  unidades: string[];
  fechaTopeSugerida: string | null;
  fechasSugeridas: string[];
  rangoFechas: {
    min: string | null;
    max: string | null;
  };
}

export interface TotalesResumen {
  registros: number;
  unidades: number;
  montoTotal: number;
}

export interface ItemResumen {
  mes?: string;
  unidad?: string;
  registros: number;
  total: number;
}

export interface ResumenData {
  totales: TotalesResumen;
  porMes: ItemResumen[];
  porUnidad: ItemResumen[];
}

export interface BalanceUnidad {
  unidad: string;
  ingresos: number;
  egresos: number;
  balance: number;
}

export interface ReporteBalanceData {
  totales: {
    totalIngresos: number;
    totalEgresos: number;
    balanceNeto: number;
  };
  porUnidad: BalanceUnidad[];
}

export interface BalancinPartida {
  partida: string;
  ingresos: number;
  egresos: number;
  balance: number;
}

export interface BalancinData {
  porPartida: BalancinPartida[];
  topUnidades: BalanceUnidad[];
}
