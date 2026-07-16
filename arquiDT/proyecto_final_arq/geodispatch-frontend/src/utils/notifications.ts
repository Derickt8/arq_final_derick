import Swal, {
    SweetAlertIcon,
    SweetAlertOptions,
    SweetAlertResult,
} from 'sweetalert2';

export class SwalAlertService {
    private static styleInjected = false;

    private static injectStylesIfNeeded() {
        if (!this.styleInjected && typeof document !== 'undefined') {
            const style = document.createElement('style');
            style.innerHTML = `
                .swal2-container,
                body .swal2-container,
                .mat-mdc-dialog-container .swal2-container { 
                    z-index: 99999999 !important; 
                    position: fixed !important;
                    pointer-events: auto !important; 
                }
            `;
            document.head.appendChild(style);
            this.styleInjected = true;
        }
    }

    private static getDynamicTarget(): HTMLElement | string {
        if (typeof document !== 'undefined') {
            const activeModalSurface = document.querySelector('.mat-mdc-dialog-surface');
            if (activeModalSurface) {
                return activeModalSurface as HTMLElement;
            }
        }
        return 'body';
    }

    private static readonly confirmColor = '#16A34A';
    private static readonly cancelColor = '#1E293B';

    static showAlert(
        title: string,
        message: string,
        icon: SweetAlertIcon = 'info',
    ): Promise<SweetAlertResult> {
        this.injectStylesIfNeeded();
        return Swal.fire({
            title,
            text: message,
            icon,
            confirmButtonText: 'Aceptar',
            confirmButtonColor: this.confirmColor,
            allowOutsideClick: false,
            allowEscapeKey: false,
            returnFocus: false,
            target: this.getDynamicTarget(),
            customClass: {
                popup: 'rounded-2xl',
                confirmButton: 'rounded-full px-6',
            },
        });
    }

    static showSuccess(
        message: string,
        title: string = 'Correcto',
    ): Promise<SweetAlertResult> {
        return this.showAlert(title, message, 'success');
    }

    static showError(
        message: string,
        title: string = 'Error',
    ): Promise<SweetAlertResult> {
        return this.showAlert(title, message, 'error');
    }

    static showWarning(
        message: string,
        title: string = 'Advertencia',
    ): Promise<SweetAlertResult> {
        return this.showAlert(title, message, 'warning');
    }

    static showInfo(
        message: string,
        title: string = 'Información',
    ): Promise<SweetAlertResult> {
        return this.showAlert(title, message, 'info');
    }

    static showLoadingAlert(
        text: string = 'Procesando solicitud...',
        title: string = 'Cargando',
    ): () => void {
        this.injectStylesIfNeeded();
        void Swal.fire({
            title,
            text,
            allowOutsideClick: false,
            allowEscapeKey: false,
            showConfirmButton: false,
            target: this.getDynamicTarget(),
            didOpen: () => {
                Swal.showLoading();
            },
            customClass: {
                popup: 'rounded-2xl',
            },
        });

        return () => {
            Swal.close();
        };
    }

    static async confirm(
        title: string,
        message: string,
        confirmButtonText: string = 'Sí, continuar',
        cancelButtonText: string = 'Cancelar',
        icon: SweetAlertIcon = 'warning',
    ): Promise<boolean> {
        this.injectStylesIfNeeded();
        const result = await Swal.fire({
            title,
            text: message,
            icon,
            showCancelButton: true,
            showCloseButton: true,
            confirmButtonText,
            cancelButtonText,
            confirmButtonColor: this.confirmColor,
            cancelButtonColor: this.cancelColor,
            target: this.getDynamicTarget(),
            reverseButtons: true,
            customClass: {
                popup: 'rounded-2xl',
                confirmButton: 'rounded-full px-6',
                cancelButton: 'rounded-full px-6',
            },
        });

        return result.isConfirmed;
    }

    static showHtml(
        options: SweetAlertOptions,
    ): Promise<SweetAlertResult> {
        return Swal.fire({
            confirmButtonText: 'Aceptar',
            confirmButtonColor: this.confirmColor,
            target: this.getDynamicTarget(),
            customClass: {
                popup: 'rounded-2xl',
                confirmButton: 'rounded-full px-6',
            },
            ...options,
        });
    }
}