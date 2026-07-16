import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'registro',
    pathMatch: 'full'
  },
  {
    path: 'registro',
    loadComponent: () => import('./pages/delivery-register/delivery-register.component')
      .then(m => m.DeliveryRegisterComponent)
  },
  {
    path: 'historial',
    loadComponent: () => import('./pages/order-history/order-history.component')
      .then(m => m.OrderHistoryComponent)
  },
  {
    path: '**',
    redirectTo: 'registro'
  }
];
