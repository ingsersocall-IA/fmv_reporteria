import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FmvApiService } from '../../core/services/fmv-api.service';
import { EstadoData } from '../../core/models/api.models';

@Component({
  selector: 'app-data-loader',
  imports: [CommonModule],
  templateUrl: './data-loader.html',
  styleUrl: './data-loader.scss',
})
export class DataLoader {
  archivoIngresosEgresos: File | null = null;
  archivoUnidades: File | null = null;
  archivoClasificadores: File | null = null;

  cargando = false;
  mensaje = '';
  error = '';
  estado: EstadoData | null = null;

  constructor(private readonly api: FmvApiService) {}

  ngOnInit(): void {
    this.refrescarEstado();
  }

  onFileChange(tipo: 'ingresosEgresos' | 'unidades' | 'clasificadores', event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (tipo === 'ingresosEgresos') {
      this.archivoIngresosEgresos = file;
      return;
    }

    if (tipo === 'unidades') {
      this.archivoUnidades = file;
      return;
    }

    this.archivoClasificadores = file;
  }

  cargarIndividual(tipo: 'ingresosEgresos' | 'unidades' | 'clasificadores'): void {
    const file =
      tipo === 'ingresosEgresos'
        ? this.archivoIngresosEgresos
        : tipo === 'unidades'
          ? this.archivoUnidades
          : this.archivoClasificadores;

    if (!file) {
      this.error = 'Selecciona un archivo antes de procesar.';
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.error = '';

    const request =
      tipo === 'ingresosEgresos'
        ? this.api.uploadIngresosEgresos(file)
        : tipo === 'unidades'
          ? this.api.uploadUnidades(file)
          : this.api.uploadClasificadores(file);

    request.subscribe({
      next: () => {
        this.mensaje = `Archivo procesado correctamente: ${file.name}`;
        this.cargando = false;
        this.refrescarEstado();
      },
      error: (err) => {
        this.error = this.getErrorMessage(err);
        this.cargando = false;
      },
    });
  }

  actualizarTodo(): void {
    const files = [this.archivoIngresosEgresos, this.archivoUnidades, this.archivoClasificadores].filter(
      (file): file is File => !!file,
    );

    if (files.length === 0) {
      this.error = 'Selecciona al menos un archivo para actualizar.';
      return;
    }

    this.cargando = true;
    this.mensaje = '';
    this.error = '';

    this.api.actualizarTodos(files).subscribe({
      next: (response) => {
        this.mensaje = response.message || 'Actualización completada.';
        this.cargando = false;
        this.refrescarEstado();
      },
      error: (err) => {
        this.error = this.getErrorMessage(err);
        this.cargando = false;
      },
    });
  }

  cargarDesdeCarpetasPredeterminadas(): void {
    this.cargando = true;
    this.mensaje = '';
    this.error = '';

    this.api.cargarDesdeCarpetasPredeterminadas().subscribe({
      next: (response) => {
        this.mensaje = response.message || 'Carga automática completada.';
        this.cargando = false;
        this.refrescarEstado();
      },
      error: (err) => {
        this.error = this.getErrorMessage(err);
        this.cargando = false;
      },
    });
  }

  refrescarEstado(): void {
    this.api.getEstado().subscribe({
      next: (estado) => {
        this.estado = estado;
      },
      error: () => {
        this.estado = null;
      },
    });
  }

  private getErrorMessage(error: unknown): string {
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const errObj = error as { error?: { message?: string; error?: string } };
      return errObj.error?.message || errObj.error?.error || 'Ocurrió un error al procesar la solicitud.';
    }

    return 'Ocurrió un error al procesar la solicitud.';
  }

}
