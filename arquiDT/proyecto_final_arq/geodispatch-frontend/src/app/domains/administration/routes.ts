import { Routes } from '@angular/router';
import { AdminLayout } from '@/app/domains/admin/layout/layout';

const routes: Routes = [
    {
        path: '',
        component: AdminLayout,
        children: [
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'welcome/welcome-page',
            },
            {
                path: 'welcome',
                loadChildren: () => import('./welcome/routes'),
            },
            {
                path: 'users',
                loadChildren: () => import('./users/routes'),
            },
            {
                path: 'roles',
                loadChildren: () => import('./roles/routes'),
            },
            {
                path: 'addresses',
                loadChildren: () => import('./addresses/routes'),
            },
            {
                path: 'verifications',
                loadChildren: () => import('./verifications/routes'),
            },
            {
                path: 'monitoring',
                loadChildren: () => import('../monitoring/routes'),
            },
        ],
    },
];

export default routes;