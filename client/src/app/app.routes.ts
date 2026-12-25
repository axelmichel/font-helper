import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'fonts',
    loadComponent: () => import('./pages').then(m => m.FontsManagementPageComponent),
  },
  { path: '**', redirectTo: '/fonts' },
];
