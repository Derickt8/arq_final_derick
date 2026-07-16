import {TranslocoHttpLoader} from '@/app/core/transloco/transloco-http-loader';
import {provideHttpClient, withFetch, withInterceptors} from '@angular/common/http';
import {
    ApplicationConfig,
    isDevMode,
    provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MAT_FORM_FIELD_DEFAULT_OPTIONS} from '@angular/material/form-field';
import {
    provideClientHydration,
    withIncrementalHydration,
} from '@angular/platform-browser';
import {
    provideRouter,
    withComponentInputBinding,
    withInMemoryScrolling,
} from '@angular/router';
import {provideIcons} from '@/app/core/icons/provider';
import {provideTheming} from '@/app/core/theming';
import {provideTransloco} from '@jsverse/transloco';
import {routes} from './app.routes';
import {importProvidersFrom} from '@angular/core';
import {NgxSpinnerModule} from 'ngx-spinner';
import {authInterceptor} from "@/app/core/auth/auth.interceptor";

export const appConfig: ApplicationConfig = {
    providers: [
        importProvidersFrom(
            NgxSpinnerModule.forRoot()
        ),
        provideBrowserGlobalErrorListeners(),
        provideHttpClient(
            withFetch(),
            withInterceptors([authInterceptor]),
        ),
        provideClientHydration(withIncrementalHydration()),
        provideRouter(
            routes,
            withComponentInputBinding(),
            withInMemoryScrolling({scrollPositionRestoration: 'enabled'})
        ),

        // Material
        {
            provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
            useValue: {
                subscriptSizing: 'dynamic',
            },
        },
        provideNativeDateAdapter(),

        // Core
        provideIcons(),
        provideTheming({
            scheme: 'system',
            primary: '#1565C0',
            error: '#dc2626',
        }),

        // Third-party
        provideTransloco({
            config: {
                availableLangs: [
                    {
                        id: 'en',
                        label: 'English',
                    },
                    {
                        id: 'es',
                        label: 'Español',
                    },
                ],
                defaultLang: 'en',
                reRenderOnLangChange: true,
                prodMode: !isDevMode(),
                missingHandler: {
                    logMissingKey: false,
                },
            },
            loader: TranslocoHttpLoader,
        }),
    ],
};
