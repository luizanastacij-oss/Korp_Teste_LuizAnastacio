import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'notas-fiscais', pathMatch: 'full' },
  {
    path: 'produtos',
    loadComponent: () => import('./produtos/produtos-list.component').then(m => m.ProdutosListComponent)
  },
  {
    path: 'notas-fiscais',
    loadComponent: () => import('./notas-fiscais/notas-list.component').then(m => m.NotasListComponent)
  },
  {
    path: 'notas-fiscais/nova',
    loadComponent: () => import('./notas-fiscais/nota-form.component').then(m => m.NotaFormComponent)
  },
  {
    path: 'indicadores',
    loadComponent: () => import('./indicadores/indicadores.component').then(m => m.IndicadoresComponent)
  }
];