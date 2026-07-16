import { IsActiveMatchOptions } from '@angular/router';

export type NavigationItem = {
  id: string;
  label: string;
  description?: string;
  route?: string;
  icon?: string;
  badge?: string;
  children?: NavigationItem[];
  disabled?: boolean;
  expanded?: boolean;
  activeOptions?: { exact: boolean } | IsActiveMatchOptions;
};

export const NAVIGATION: NavigationItem[] = [
  {
    id: 'administration',
    label: 'Administración',
    description: 'Control de accesos y parámetros',
    children: [
      {
        id: 'administration.menu',
        label: 'Administración',
        icon: 'settings',
        children: [
          {
            id: 'administration.param.users',
            label: 'Usuarios',
            icon: 'users',
            route: '/administration/users/list-users',
          },
          {
            id: 'administration.param.roles',
            label: 'Roles',
            icon: 'shield',
            route: '/administration/roles/list-roles',
          },
          {
            id: 'administration.param.addresses',
            label: 'Direcciones',
            icon: 'map-pin',
            route: '/administration/addresses/list-addresses',
          },
          {
            id: 'administration.param.verifications',
            label: 'Verificaciones',
            icon: 'shield-check',
            route: '/administration/verifications/list-verifications',
          },
        ],
      },
    ],
  },
  {
    id: 'monitoring',
    label: 'Logística',
    description: 'Supervisión en tiempo real',
    children: [
      {
        id: 'monitoring.menu',
        label: 'Monitoreo',
        icon: 'activity',
        children: [
          {
            id: 'monitoring.map',
            label: 'Mapa de Pedidos',
            icon: 'map',
            route: '/administration/monitoring/map',
          },
        ],
      },
    ],
  },
];
