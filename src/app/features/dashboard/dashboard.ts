import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FmvApiService } from '../../core/services/fmv-api.service';
import { EstadoData } from '../../core/models/api.models';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  estado: EstadoData | null = null;
  cargando = false;
  error = '';

  constructor(private readonly api: FmvApiService) {}

  ngOnInit(): void {
    this.refrescar();
  }

  refrescar(): void {
    this.cargando = true;
    this.error = '';
    this.api.getEstado().subscribe({
      next: (estado) => {
        this.estado = estado;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudo leer el estado del backend.';
        this.cargando = false;
      },
    });
  }
}
