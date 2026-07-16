import { Route } from '@angular/router';
import { authGuard } from '@/app/core/auth/auth.guard';
import { guestGuard } from '@/app/core/auth/guest.guard';

export const routes: Route[] = [
    // Website
    {
        path: 'home',
        loadChildren: () => import('./domains/website/routes'),
    },

    // Auth
    {
        path: 'auth',
        canActivate: [guestGuard],
        loadChildren: () => import('./domains/auth/routes'),
    },

    // Root
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'administration/welcome/welcome-page',
    },

    // Administration
    {
        path: 'administration',
        canActivate: [authGuard],
        canActivateChild: [authGuard],
        loadChildren: () => import('./domains/administration/routes'),
    },

    // Coming soon
    {
        path: 'coming-soon',
        loadChildren: () => import('./domains/coming-soon/routes'),
    },

    // 404
    {
        path: '**',
        redirectTo: 'auth/sign-in',
    },
];