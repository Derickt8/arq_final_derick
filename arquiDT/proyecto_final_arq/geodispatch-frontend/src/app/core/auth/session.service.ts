import {inject, Injectable, signal} from '@angular/core';
import {LocalStorage} from "@/app/core/local-storage";
import {
    JwtPayload, SessionAddress,
    SessionApplication,
    SessionData,
    SessionMenuItem,
    SessionRole,
    SessionUser,
    SignInResponse,
} from './auth.types';
import {jwtDecode} from "jwt-decode";

@Injectable({
    providedIn: 'root',
})
export class SessionService {
    private readonly _localStorage = inject(LocalStorage);

    private readonly accessTokenKey = 'geodispatch_access_token';
    private readonly sessionKey = 'geodispatch_session';

    private readonly _session = signal<SessionData | null>(
        this.loadSessionFromStorage(),
    );

    readonly session = this._session.asReadonly();

    get accessToken(): string | null {
        return this._localStorage.getItem(this.accessTokenKey);
    }

    get user(): SessionUser | null {
        return this._session()?.user ?? null;
    }

    get address(): SessionAddress | null {
        return this._session()?.address ?? null;
    }

    get application(): SessionApplication | null {
        return this._session()?.application ?? null;
    }

    get role(): SessionRole | null {
        return this._session()?.role ?? null;
    }

    get menu(): SessionMenuItem[] {
        return this._session()?.menu ?? [];
    }

    get isTokenExpired(): boolean {
        const token = this.accessToken;

        if (!token) {
            return true;
        }

        try {
            const decoded = jwtDecode<JwtPayload>(token);
            const now = Math.floor(Date.now() / 1000);

            return !decoded.exp || decoded.exp <= now;
        } catch {
            return true;
        }
    }

    get isAuthenticated(): boolean {
        return !!this.accessToken
            && !!this._session()
            && !this.isTokenExpired;
    }

    setSession(response: SignInResponse): void {
        const session: SessionData = {
            user: response.user,
            address: response.address,
            application: response.application,
            role: response.role,
            menu: response.menu,
        };

        this._localStorage.setItem(
            this.accessTokenKey,
            response.accessToken,
        );

        this._localStorage.setItem(
            this.sessionKey,
            JSON.stringify(session),
        );

        this._session.set(session);
    }

    clearSession(): void {
        this._localStorage.removeItem(this.accessTokenKey);
        this._localStorage.removeItem(this.sessionKey);
        this._session.set(null);
    }

    private loadSessionFromStorage(): SessionData | null {
        const value = this._localStorage.getItem(this.sessionKey);

        if (!value) {
            return null;
        }

        try {
            return JSON.parse(value) as SessionData;
        } catch {
            this._localStorage.removeItem(this.sessionKey);
            return null;
        }
    }
}