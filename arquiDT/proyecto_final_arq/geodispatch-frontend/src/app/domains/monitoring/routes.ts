import { Routes } from '@angular/router';
import { ListMap } from './map/list-map/list-map';

export default [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'map',
  },
  {
    path: 'map',
    component: ListMap,
  },
] as Routes;
