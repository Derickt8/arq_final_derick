import {HttpErrorResponse} from '@angular/common/http';
import {Component, inject, OnInit, signal} from '@angular/core';
import {
    form,
    FormField,
    required,
    submit,
} from '@angular/forms/signals';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {
    catchError,
    finalize,
    firstValueFrom,
    throwError,
    timeout,
} from 'rxjs';

import {AuthService} from '@/app/core/auth/auth.service';
import {environment} from '@/environments/environment';
import {ErrorUtils} from '@/utils/error.utils';
import {SwalAlertService} from "@/utils/notifications";
import {NgxSpinnerService} from "ngx-spinner";
import {SessionService} from "@/app/core/auth/session.service";

@Component({
    selector: 'auth-sign-in',
    templateUrl: './sign-in.html',
    imports: [
        RouterLink,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatCheckboxModule,
        FormField,
    ],
})
export default class AuthSignIn implements OnInit {
    private readonly _router = inject(Router);
    private readonly _activatedRoute = inject(ActivatedRoute);
    private readonly _authService = inject(AuthService);
    private readonly _spinner = inject(NgxSpinnerService);
    private readonly _sessionService = inject(SessionService);

    ngOnInit(): void {
        if (this._sessionService.isTokenExpired) {
            this._sessionService.clearSession();
        }
    }

    protected readonly signInFormModel = signal({
        identification: '999999999',
        password: '999999999',
    });

    protected readonly signInForm = form(this.signInFormModel, (form) => {
        required(form.identification, {
            message: 'Debe ingresar su identificación',
        });

        required(form.password, {
            message: 'Debe ingresar su contraseña',
        });
    });

    signIn(event: Event): void {
        event.preventDefault();

        submit(this.signInForm, async () => {
            this._spinner.show();

            const credentials = {
                identification: this.signInFormModel().identification.trim(),
                alias: environment.alias,
                password: this.signInFormModel().password,
            };
            await firstValueFrom(
                this._authService.signIn(credentials).pipe(
                    timeout(15000),
                    catchError((error: HttpErrorResponse) => {
                        SwalAlertService.showError(
                            ErrorUtils.getErrorMessage(error),
                        );
                        return throwError(() => error);
                    }),
                    finalize(() => {
                        this._spinner.hide()
                    }),
                ),
            );
            const returnUrl =
                this._activatedRoute.snapshot.queryParamMap.get('returnUrl');
            console.log('RETURN URL:', returnUrl);

            const redirectURL =
                returnUrl &&
                returnUrl.startsWith('/') &&
                !returnUrl.startsWith('/auth')
                    ? returnUrl
                    : '/administration/welcome/welcome-page';
            await this._router.navigateByUrl(redirectURL);
        });
    }
}