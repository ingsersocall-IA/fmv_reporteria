import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  ActualizarTodosData,
  ApiResponse,
  BalancinData,
  EstadoData,
  ReporteBalanceData,
  ReportesSugerencias,
  ResumenData,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class FmvApiService {
  private readonly apiUrl = '/api';

  constructor(private readonly http: HttpClient) {}

  getEstado(): Observable<EstadoData> {
    return this.http
      .get<ApiResponse<EstadoData>>(`${this.apiUrl}/archivos/estado`)
      .pipe(map((response) => response.data));
  }

  getUnidades(): Observable<string[]> {
    return this.http
      .get<ApiResponse<string[]>>(`${this.apiUrl}/unidades/nombres`)
      .pipe(map((response) => response.data));
  }

  getSugerenciasReportes(): Observable<ReportesSugerencias> {
    return this.http
      .get<ApiResponse<ReportesSugerencias>>(`${this.apiUrl}/reportes/sugerencias`)
      .pipe(map((response) => response.data));
  }

  getResumenIngresos(): Observable<ResumenData> {
    return this.http
      .get<ApiResponse<ResumenData>>(`${this.apiUrl}/reportes/resumen/ingresos`)
      .pipe(map((response) => response.data));
  }

  getResumenEgresos(): Observable<ResumenData> {
    return this.http
      .get<ApiResponse<ResumenData>>(`${this.apiUrl}/reportes/resumen/egresos`)
      .pipe(map((response) => response.data));
  }

  getReporteBalance(): Observable<ReporteBalanceData> {
    return this.http
      .get<ApiResponse<ReporteBalanceData>>(`${this.apiUrl}/reportes/balance`)
      .pipe(map((response) => response.data));
  }

  getBalancin(): Observable<BalancinData> {
    return this.http
      .get<ApiResponse<BalancinData>>(`${this.apiUrl}/reportes/balancin`)
      .pipe(map((response) => response.data));
  }

  uploadIngresosEgresos(file: File): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/archivos/upload-ingresos-egresos`, this.singleFileBody(file));
  }

  uploadUnidades(file: File): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/archivos/upload-unidades`, this.singleFileBody(file));
  }

  uploadClasificadores(file: File): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/archivos/upload-clasificadores`, this.singleFileBody(file));
  }

  actualizarTodos(files: File[]): Observable<ApiResponse<ActualizarTodosData>> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return this.http.post<ApiResponse<ActualizarTodosData>>(`${this.apiUrl}/archivos/actualizar-todos`, formData);
  }

  cargarDesdeCarpetasPredeterminadas(): Observable<ApiResponse<ActualizarTodosData>> {
    return this.http.post<ApiResponse<ActualizarTodosData>>(`${this.apiUrl}/archivos/cargar-desde-carpetas`, {});
  }

  descargarConsolidadoIngresos(): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.apiUrl}/reportes/consolidado/ingresos`, {
      observe: 'response',
      responseType: 'blob',
    });
  }

  descargarConsolidadoEgresos(): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.apiUrl}/reportes/consolidado/egresos`, {
      observe: 'response',
      responseType: 'blob',
    });
  }

  descargarIndividualIngresos(unidad: string, fechaTope?: string): Observable<HttpResponse<Blob>> {
    return this.http.post(
      `${this.apiUrl}/reportes/individual/ingresos`,
      { unidad, fechaTope: fechaTope || undefined },
      {
        observe: 'response',
        responseType: 'blob',
      },
    );
  }

  descargarIndividualEgresos(unidad: string, fechaTope?: string): Observable<HttpResponse<Blob>> {
    return this.http.post(
      `${this.apiUrl}/reportes/individual/egresos`,
      { unidad, fechaTope: fechaTope || undefined },
      {
        observe: 'response',
        responseType: 'blob',
      },
    );
  }

  private singleFileBody(file: File): FormData {
    const formData = new FormData();
    formData.append('file', file);
    return formData;
  }
}
