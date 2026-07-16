import { Component, computed, inject } from '@angular/core';
import { SessionService } from '@/app/core/auth/session.service';

@Component({
    selector: 'app-welcome-page',
    templateUrl: './welcome.html',
    styleUrl: './welcome.css',
})
export class WelcomeComponent {

    private readonly _sessionService = inject(SessionService);

    protected readonly currentYear = new Date().getFullYear();

    protected readonly fullName = computed(() => {
        const user = this._sessionService.user;

        if (!user) {
            return 'Usuario';
        }

        return [
            user.firstName,
            user.lastName,
        ]
            .filter(Boolean)
            .join(' ');
    });
}