import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'data-loader',
    loadComponent: () =>
      import('./features/data-loader/data-loader').then((m) => m.DataLoader),
  },
  {
    path: 'reportes',
    loadComponent: () =>
      import('./features/reportes/reportes').then((m) => m.Reportes),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
