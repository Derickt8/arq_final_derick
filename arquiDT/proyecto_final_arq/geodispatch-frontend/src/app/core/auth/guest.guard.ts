import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SessionService } from './session.service';

export const guestGuard: CanActivateFn = () => {
    const sessionService = inject(SessionService);
    const router = inject(Router);

    if (sessionService.isAuthenticated) {
        return router.createUrlTree([
            '/administration/welcome/welcome-page',
        ]);
    }

    return true;
};