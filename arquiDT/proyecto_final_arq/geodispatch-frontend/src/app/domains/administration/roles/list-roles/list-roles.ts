    import { HttpErrorResponse } from '@angular/common/http';
    import { CommonModule } from '@angular/common';
    import {
        Component,
        computed,
        inject,
        OnInit,
        signal,
    } from '@angular/core';
    import { FormControl, ReactiveFormsModule } from '@angular/forms';
    import { MatDialog, MatDialogModule } from '@angular/material/dialog';
    import { MatIconModule } from '@angular/material/icon';

    import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
    import {
        catchError,
        debounceTime,
        distinctUntilChanged,
        finalize,
        firstValueFrom,
        throwError,
        timeout,
    } from 'rxjs';
    import { NgxSpinnerService } from 'ngx-spinner';

    import { RolesService } from '@/app/core/administration/roles-service/roles.service';
    import { CardCustomComponent } from '@/custom-components/ui/card-custom/card-custom.component';
    import { SearchCustomComponent } from '@/custom-components/forms/search-custom/search-custom.component';
    import { UsersModalComponent } from '@/custom-components/roles/role-user/users-modal.component';
    import { ErrorUtils } from '@/utils/error.utils';
    import { SwalAlertService } from '@/utils/notifications';

    interface RoleItem {
        id: string;
        name: string;
        description: string;
        svgIcon: string;
        iconClass: string;
        iconBgClass: string;
    }

    @Component({
        selector: 'app-list-roles',
        standalone: true,
        imports: [
            CommonModule,
            ReactiveFormsModule,
            MatDialogModule,
            MatIconModule,
            CardCustomComponent,
            SearchCustomComponent,
            TranslocoPipe,
        ],
        templateUrl: './list-roles.html',
        styleUrl: './list-roles.scss',
    })
    export class ListRoles implements OnInit {
        private readonly dialog = inject(MatDialog);
        private readonly translocoService = inject(TranslocoService);
        private readonly rolesService = inject(RolesService);
        private readonly spinner = inject(NgxSpinnerService);

        private readonly MIN_SEARCH_LENGTH = 3;

        searchControl = new FormControl('');

        readonly pageIndex = signal(1);
        readonly pageSize = signal(10);
        readonly totalRecords = signal(0);
        readonly allRoles = signal<RoleItem[]>([]);
        readonly isLoading = signal(false);

        readonly filteredRoles = computed(() => this.allRoles());

        readonly stats = computed(() => [
            {
                title: this.translocoService.translate(
                    'role_management.summary_cards.total_roles.label',
                ),
                value: this.totalRecords().toString(),
                subtext: this.translocoService.translate(
                    'role_management.summary_cards.total_roles.subtitle',
                ),
                svgIcon: 'users',
                iconClass: 'text-[#2196F3]',
                iconBgClass: 'bg-[#2196F3]/10 dark:bg-[#2196F3]/20',
                subtextClass: 'text-gray-500 dark:text-zinc-400',
            },
            {
                title: this.translocoService.translate(
                    'role_management.summary_cards.linked_apps.label',
                ),
                value: this.translocoService.translate(
                    'role_management.summary_cards.linked_apps.value',
                ),
                subtext: this.translocoService.translate(
                    'role_management.summary_cards.linked_apps.subtitle',
                ),
                svgIcon: 'shield-user',
                iconClass: 'text-[#4CAF50]',
                iconBgClass: 'bg-[#4CAF50]/10 dark:bg-[#4CAF50]/20',
                subtextClass: 'text-[#2196F3] dark:text-[#64B5F6]',
            },
            {
                title: this.translocoService.translate(
                    'role_management.summary_cards.general_status.label',
                ),
                value: this.translocoService.translate(
                    'role_management.summary_cards.general_status.value',
                ),
                subtext: this.translocoService.translate(
                    'role_management.summary_cards.general_status.subtitle',
                ),
                svgIcon: 'history',
                iconClass: 'text-[#F44336]',
                iconBgClass: 'bg-[#F44336]/10 dark:bg-[#F44336]/20',
                subtextClass: 'text-[#F44336] dark:text-[#EF5350]',
            },
        ]);

        ngOnInit(): void {
            this.loadRoles();

            this.searchControl.valueChanges
                .pipe(
                    debounceTime(500),
                    distinctUntilChanged(),
                )
                .subscribe((value) => {
                    const search = (value || '').trim();

                    this.pageIndex.set(1);

                    if (!search.length) {
                        this.loadRoles();
                        return;
                    }

                    if (search.length >= this.MIN_SEARCH_LENGTH) {
                        this.loadRoles(search);
                    }
                });
        }

        async loadRoles(search = ''): Promise<void> {
            this.spinner.show();
            this.isLoading.set(true);

            await firstValueFrom(
                this.rolesService
                    .findAll(
                        this.pageIndex(),
                        this.pageSize(),
                        {
                            status: 'A',
                        },
                        search,
                        'createdAt',
                        'DESC',
                    )
                    .pipe(
                        timeout(15000),
                        catchError((error: HttpErrorResponse) => {
                            SwalAlertService.showError(
                                ErrorUtils.getErrorMessage(error),
                            );

                            return throwError(() => error);
                        }),
                        finalize(() => {
                            this.spinner.hide();
                            this.isLoading.set(false);
                        }),
                    ),
            )
                .then((response) => {
                    this.totalRecords.set(response.total || 0);

                    this.allRoles.set(
                        response.data.map((role) => ({
                            id: role.id,
                            name: role.name,
                            description: role.description,
                            svgIcon: this.getRoleIcon(role.name),
                            iconClass: this.getRoleIconClass(role.name),
                            iconBgClass: this.getRoleBackground(role.name),
                        })),
                    );
                })
                .catch(() => {
                    this.totalRecords.set(0);
                    this.allRoles.set([]);
                });
        }

        translateRoleDescription(roleName: string): string {
            if (roleName === 'ADMIN') {
                return this.translocoService.translate(
                    'role_management.attribution_dictionary.descriptions.admin',
                );
            }

            if (roleName === 'CLIENT') {
                return this.translocoService.translate(
                    'role_management.attribution_dictionary.descriptions.client',
                );
            }

            if (roleName === 'TECHNICIAN') {
                return this.translocoService.translate(
                    'role_management.attribution_dictionary.descriptions.technician',
                );
            }

            return '';
        }

        openUsersModal(role: RoleItem): void {
            const transDesc = this.translateRoleDescription(role.name);

            this.dialog.open(UsersModalComponent, {
                width: '800px',
                data: {
                    idRole: role.id,
                    rol: role.name,
                    descripcion: transDesc || role.description,
                },
                panelClass: 'custom-dialog-panel',
            });
        }

        private getRoleIcon(roleName: string): string {
            switch (roleName.toUpperCase()) {
                case 'ADMIN':
                    return 'badge-check';
                case 'CLIENT':
                    return 'user';
                case 'TECHNICIAN':
                    return 'settings-2';
                default:
                    return 'shield';
            }
        }

        private getRoleIconClass(roleName: string): string {
            switch (roleName.toUpperCase()) {
                case 'ADMIN':
                    return 'text-blue-600 dark:text-blue-400';
                case 'CLIENT':
                    return 'text-purple-600 dark:text-purple-400';
                case 'TECHNICIAN':
                    return 'text-orange-600 dark:text-orange-400';
                default:
                    return 'text-green-600 dark:text-green-400';
            }
        }

        private getRoleBackground(roleName: string): string {
            switch (roleName.toUpperCase()) {
                case 'ADMIN':
                    return 'bg-blue-50 dark:bg-blue-950/20';
                case 'CLIENT':
                    return 'bg-purple-50 dark:bg-purple-950/20';
                case 'TECHNICIAN':
                    return 'bg-orange-50 dark:bg-orange-950/20';
                default:
                    return 'bg-green-50 dark:bg-green-950/20';
            }
        }
    }