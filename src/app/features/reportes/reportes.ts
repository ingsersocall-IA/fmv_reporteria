import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { FmvApiService } from '../../core/services/fmv-api.service';
import { BalancinData, ReporteBalanceData, ReportesSugerencias, ResumenData } from '../../core/models/api.models';

@Component({
  selector: 'app-reportes',
  imports: [CommonModule, FormsModule],
  templateUrl: './reportes.html',
  styleUrl: './reportes.scss',
})
export class Reportes {
  unidades: string[] = [];
  sugerencias: ReportesSugerencias | null = null;
  unidadSeleccionada = '';
  fechaTope = '';

  cargando = false;
  mensaje = '';
  aviso = '';
  error = '';
  cargandoAnalitica = false;
  resumenIngresos: ResumenData | null = null;
  resumenEgresos: ResumenData | null = null;
  reporteBalance: ReporteBalanceData | null = null;
  balancin: BalancinData | null = null;

  constructor(private readonly api: FmvApiService) {}

  ngOnInit(): void {
    this.cargarSugerencias();
    this.cargarAnalitica();
  }

  descargarConsolidado(tipo: 'ingresos' | 'egresos'): void {
    this.cargando = true;
    this.mensaje = '';
    this.aviso = '';
    this.error = '';

    const request =
      tipo === 'ingresos' ? this.api.descargarConsolidadoIngresos() : this.api.descargarConsolidadoEgresos();

    request.subscribe({
      next: (response) => {
        this.saveResponseFile(response, `REPORTE_${tipo}.xlsx`);
        this.mensaje = `Reporte consolidado de ${tipo} generado.`;
        this.cargando = false;
      },
      error: async (err: HttpErrorResponse) => {
        const parsed = await this.parseHttpError(err);
        if (parsed.noData) {
          this.aviso = parsed.message;
        } else {
          this.error = parsed.message;
        }
        this.cargando = false;
      },
    });
  }

  descargarIndividual(tipo: 'ingresos' | 'egresos'): void {
    if (!this.unidadSeleccionada.trim()) {
      this.error = 'Selecciona una unidad para generar el reporte individual.';
      return;
    }

    if (this.unidadSeleccionada === 'GENERAL') {
      this.descargarConsolidado(tipo);
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.aviso = '';
    this.error = '';

    const request =
      tipo === 'ingresos'
        ? this.api.descargarIndividualIngresos(this.unidadSeleccionada, this.fechaTope || undefined)
        : this.api.descargarIndividualEgresos(this.unidadSeleccionada, this.fechaTope || undefined);

    request.subscribe({
      next: (response) => {
        this.saveResponseFile(response, `REPORTE_${tipo}_${this.unidadSeleccionada}.xlsx`);
        this.mensaje = `Reporte individual de ${tipo} generado para ${this.unidadSeleccionada}.`;
        this.cargando = false;
      },
      error: async (err: HttpErrorResponse) => {
        const parsed = await this.parseHttpError(err);
        if (parsed.noData) {
          this.aviso = parsed.message;
        } else {
          this.error = parsed.message;
        }
        this.cargando = false;
      },
    });
  }

  private saveResponseFile(response: HttpResponse<Blob>, fallbackName: string): void {
    const blob = response.body;
    if (!blob) {
      this.error = 'No se recibió archivo para descargar.';
      return;
    }

    const disposition = response.headers.get('content-disposition') || '';
    const fileNameMatch = disposition.match(/filename\*?=(?:UTF-8''|\"?)([^\";]+)/i);
    const fileName = fileNameMatch?.[1] ? decodeURIComponent(fileNameMatch[1].trim()) : fallbackName;

    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  seleccionarFecha(fecha: string): void {
    this.fechaTope = fecha;
  }

  cargarAnalitica(): void {
    this.cargandoAnalitica = true;
    this.api.getResumenIngresos().subscribe({
      next: (data) => {
        this.resumenIngresos = data;
      },
      error: () => {
        this.error = 'No se pudo cargar Resumen de Ingresos.';
      },
    });

    this.api.getResumenEgresos().subscribe({
      next: (data) => {
        this.resumenEgresos = data;
      },
      error: () => {
        this.error = 'No se pudo cargar Resumen de Egresos.';
      },
    });

    this.api.getReporteBalance().subscribe({
      next: (data) => {
        this.reporteBalance = data;
      },
      error: () => {
        this.error = 'No se pudo cargar ReporteBalance.';
      },
    });

    this.api.getBalancin().subscribe({
      next: (data) => {
        this.balancin = data;
        this.cargandoAnalitica = false;
      },
      error: () => {
        this.error = 'No se pudo cargar BALANCIN.';
        this.cargandoAnalitica = false;
      },
    });
  }

  private cargarSugerencias(): void {
    this.api.getSugerenciasReportes().subscribe({
      next: (sugerencias) => {
        this.sugerencias = sugerencias;
        this.unidades = [sugerencias.unidadGeneral, ...sugerencias.unidades];

        if (!this.unidadSeleccionada) {
          this.unidadSeleccionada = sugerencias.unidadGeneral;
        }

        if (!this.fechaTope && sugerencias.fechaTopeSugerida) {
          this.fechaTope = sugerencias.fechaTopeSugerida;
        }
      },
      error: () => {
        this.api.getUnidades().subscribe({
          next: (unidades) => {
            this.unidades = ['GENERAL', ...unidades];
            this.unidadSeleccionada = 'GENERAL';
          },
          error: () => {
            this.error = 'No se pudo cargar la lista de unidades ni las sugerencias.';
          },
        });
      },
    });
  }

  private async parseHttpError(error: HttpErrorResponse): Promise<{ message: string; noData: boolean }> {
    const fallback = { message: 'Error al generar el reporte.', noData: false };

    if (error.error instanceof Blob) {
      const text = await error.error.text();
      try {
        const parsed = JSON.parse(text) as { message?: string; error?: string };
        const message = parsed.message || parsed.error || fallback.message;
        return { message, noData: parsed.error === 'SIN_DATOS' || message.toLowerCase().includes('no hay datos') };
      } catch {
        return { message: text || fallback.message, noData: text.toLowerCase().includes('no hay datos') };
      }
    }

    if (typeof error.error === 'object' && error.error !== null) {
      const errObj = error.error as { message?: string; error?: string };
      const message = errObj.message || errObj.error || fallback.message;
      return { message, noData: errObj.error === 'SIN_DATOS' || message.toLowerCase().includes('no hay datos') };
    }

    return fallback;
  }

}
