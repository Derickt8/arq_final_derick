import {Component, OnInit, inject, signal, computed, DestroyRef, effect, untracked, ChangeDetectorRef} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HttpErrorResponse} from "@angular/common/http";
import {FormGroup, FormControl, ReactiveFormsModule} from '@angular/forms';
import {MatTableDataSource} from '@angular/material/table';
import {MatIconModule} from '@angular/material/icon';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {firstValueFrom} from 'rxjs';
import {debounceTime, distinctUntilChanged, filter} from 'rxjs/operators';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {TranslocoPipe, TranslocoService} from '@jsverse/transloco';
import {NgxSpinnerService} from 'ngx-spinner';
import {CardCustomComponent} from '@/custom-components/ui/card-custom/card-custom.component';
import {SearchCustomComponent} from '@/custom-components/forms/search-custom/search-custom.component';
import {CustomSelectComponent} from '@/custom-components/forms/custom-select/custom-select.component';
import {TableCustomComponent} from '@/custom-components/ui/table-custom/table-custom.component';
import {PaginatorComponent} from '@/custom-components/ui/paginator-custom/paginator.component';
import {EditUsersComponent} from '@/custom-components/users/edit-users/edit-users.component';
import {RegistrosMensualesChartComponent} from '@/custom-components/charts/registros-mensuales-chart/registros-mensuales-chart.component';
import {SmallModalComponent} from '@/custom-components/modals/small-modal/small-modal.component';
import {UsersService} from '@/app/core/administration/users-service/users.service';
import {User} from '@/app/core/administration/users-service/users.types';
import {SessionService} from '@/app/core/auth/session.service';
import {RolesService} from '@/app/core/administration/roles-service/roles.service';
import {Role} from '@/app/core/administration/roles-service/roles.types';
import {ErrorUtils} from "@/utils/error.utils";
import {SwalAlertService} from "@/utils/notifications";
export interface TableAction {
    label?: string;
    svgIcon: string;
    class: string;
    action: () => void;
}
export interface MappedUserRow {
    id: string;
    nombre: string;
    iniciales: string;
    identificacion: string;
    mail: string;
    telefono: string;
    rol: string;
    createdAt: string;
    estado: string;
    avatarBg: string;
    avatarText: string;
    rawUser: User;
    actions?: TableAction[];
}
export interface UserSummaryStat {
    title: string;
    count: number;
    description: string;
}
export interface ColumnDef {
    field: string;
    header: string;
    headerClass?: string;
    cellClass?: string;
    cellRenderer?: (row: MappedUserRow) => { text: string; class?: string; svgIcon?: string; iconClass?: string };
}
const AVATAR_COLORS = [
    {bg: 'bg-blue-100 dark:bg-blue-950/40', text: 'text-blue-800 dark:text-blue-300'},
    {bg: 'bg-purple-100 dark:bg-purple-950/40', text: 'text-purple-800 dark:text-purple-300'},
    {bg: 'bg-green-100 dark:bg-green-950/40', text: 'text-green-800 dark:text-green-300'},
    {bg: 'bg-orange-100 dark:bg-orange-950/40', text: 'text-orange-800 dark:text-orange-300'},
    {bg: 'bg-teal-100 dark:bg-teal-950/40', text: 'text-teal-800 dark:text-teal-300'},
];
const STATS_COLORS = [
    { bg: 'bg-blue-50 dark:bg-blue-950/30', text: 'text-blue-500 dark:text-blue-400' },
    { bg: 'bg-purple-50 dark:bg-purple-950/30', text: 'text-purple-500 dark:text-purple-400' },
    { bg: 'bg-orange-50 dark:bg-orange-950/30', text: 'text-orange-500 dark:text-orange-400' },
    { bg: 'bg-green-50 dark:bg-green-950/30', text: 'text-green-500 dark:text-green-400' },
    { bg: 'bg-teal-50 dark:bg-teal-950/30', text: 'text-teal-500 dark:text-teal-400' },
    { bg: 'bg-rose-50 dark:bg-rose-950/30', text: 'text-rose-500 dark:text-rose-400' },
    { bg: 'bg-indigo-50 dark:bg-indigo-950/30', text: 'text-indigo-500 dark:text-indigo-400' },
    { bg: 'bg-cyan-50 dark:bg-cyan-950/30', text: 'text-cyan-500 dark:text-cyan-400' }
];
const STATS_ICONS = [
    'user', 'shield', 'settings-2', 'users', 'briefcase', 
    'activity', 'cpu', 'layers', 'key', 'database'
];
const ROLE_STYLES: Record<string, string> = {
    'ADMIN': 'bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300',
    'TECHNICIAN': 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300',
    'USER': 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300',
    'CLIENT': 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300',
};

export function getRoleStyling(role: string): string {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center justify-center ';
    const customStyle = ROLE_STYLES[role] || 'bg-gray-100 text-gray-800 dark:bg-gray-950/40 dark:text-gray-300';
    return baseClass + customStyle;
}

function getStatusStyling(status: string): string {
    let cssClass = 'px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center justify-center ';
    if (status === 'Activo' || status === 'Active') return cssClass + 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300';
    return cssClass + 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300';}
@Component({
    selector: 'app-list-users',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatIconModule,
        MatDialogModule,
        CardCustomComponent,
        SearchCustomComponent,
        CustomSelectComponent,
        TableCustomComponent,
        PaginatorComponent,
        TranslocoPipe,
        RegistrosMensualesChartComponent
    ],
    templateUrl: './list-users.html',
    styleUrl: './list-users.scss'})

export class ListUsers implements OnInit {
    private readonly _translocoService = inject(TranslocoService);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _usersService = inject(UsersService);
    private readonly _sessionService = inject(SessionService);
    private readonly _spinner = inject(NgxSpinnerService);
    private readonly _rolesService = inject(RolesService);
    private readonly _dialog = inject(MatDialog);
    private readonly _cdr = inject(ChangeDetectorRef);

    readonly filterForm = new FormGroup({
        estado: new FormControl('Todas'),
        rol: new FormControl('Todas')
    });
    readonly searchControl = new FormControl('');

    readonly pageIndex = signal(1);
    readonly pageSize = signal(10);
    readonly totalRecords = signal(0);
    readonly allUsers = signal<MappedUserRow[]>([]);
    readonly apiSummaryData = signal<UserSummaryStat[]>([]);
    readonly isLoading = signal(false);
    readonly selectedUser = signal<MappedUserRow | null>(null);
    readonly rolesOptions = signal<string[]>(['Todas']);
    readonly estadosOptions = signal<string[]>(['Todas', 'Activo', 'Inactivo']);
    readonly allLabel = signal('Todas');

    private readonly _searchSignal = toSignal(
        this.searchControl.valueChanges.pipe(
            debounceTime(400),
            distinctUntilChanged(),
            filter((texto) => {
                const valor = (texto || '').trim();
                return valor.length === 0 || valor.length >= 3;
            })
        ),
        { initialValue: '' }
    );

    private readonly _filterSignal = toSignal(
        this.filterForm.valueChanges.pipe(
            distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
        ),
        { initialValue: this.filterForm.value }
    );
    readonly stats = computed(() => {
        const summary = this.apiSummaryData();
        return summary.map((item) => {
            const roleName = item.title || '';
            let hash = 0;
            for (let i = 0; i < roleName.length; i++) {
                hash = roleName.charCodeAt(i) + ((hash << 5) - hash);
            }
            hash = Math.abs(hash);
            const color = STATS_COLORS[hash % STATS_COLORS.length];
            const icon = STATS_ICONS[hash % STATS_ICONS.length];
            return {
                title: roleName,
                value: item.count.toString(),
                subtext: item.description,
                svgIcon: icon,
                iconClass: color.text,
                iconBgClass: color.bg
            };
        });
    });

    //DATOS COMPONENTE VISUAL
    dataSource = new MatTableDataSource<MappedUserRow>([]);
    displayedColumns: string[] = ['nombre', 'identificacion', 'mail', 'telefono', 'rol', 'createdAt', 'estado', 'actions'];
    columnDefs: ColumnDef[] = [];
    private _dbRoles: string[] = [];
    private _isInitialLoad = true;

    constructor() {
        // Efecto reactivo puro: Se dispara automáticamente cuando page, size, search o filters cambian.
        // Reemplaza a combineLatest y elimina memory leaks.
        effect(() => {
            const page = this.pageIndex();
            const size = this.pageSize();
            const search = this._searchSignal();
            const filters = this._filterSignal();

            // Evitamos cargar datos antes del OnInit
            if (!this._isInitialLoad) {
                untracked(() => this.loadTableData());
            }
        }, { allowSignalWrites: true });
    }

    /**
     * Punto de entrada del componente. Configura columnas, inicia carga de metadatos,
     * fuerza la primera carga de datos y se suscribe a los cambios de idioma.
     */
    ngOnInit(): void {
        this.initColumnDefs();
        this.loadInitialMetaData();
        this._isInitialLoad = false;
        
        // Carga inicial forzada
        this.loadTableData();

        // Mantenemos la traducción con reactividad nativa
        this._translocoService.selectTranslation()
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe(() => {
                this.updateTranslations();
            });
    }
    /**
     * Define el esquema de la tabla: columnas, encabezados, CSS y el renderizado personalizado
     * de las celdas (avatares, iconos, estilos).
     */
    private initColumnDefs(): void {
        this.columnDefs = [
            {
                field: 'nombre',
                header: 'USUARIO',
                headerClass: 'text-left justify-start',
                cellClass: 'text-left justify-start',
                cellRenderer: (row: MappedUserRow) => ({
                    text: row.nombre,
                    class: 'font-semibold block text-gray-800 dark:text-gray-200',
                    svgIcon: 'user',
                    iconClass: 'w-8 h-8 rounded-full border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-400 dark:text-gray-500 p-1.5'
                })
            },
            {
                field: 'identificacion',
                header: 'IDENTIFICACIÓN',
                headerClass: 'text-center justify-center',
                cellClass: 'text-center justify-center font-medium'
            },
            {
                field: 'mail',
                header: 'CORREO',
                headerClass: 'text-center justify-center',
                cellClass: 'text-center justify-center break-all select-all'
            },
            {
                field: 'telefono',
                header: 'TELÉFONO',
                headerClass: 'text-center justify-center',
                cellClass: 'text-center justify-center'
            },
            {
                field: 'rol',
                header: 'ROL',
                headerClass: 'text-center justify-center',
                cellClass: 'text-center justify-center flex items-center justify-center',
                cellRenderer: (row: MappedUserRow) => ({
                    text: row.rol,
                    class: getRoleStyling(row.rol)
                })
            },
            {
                field: 'createdAt',
                header: 'F. CREACIÓN',
                headerClass: 'text-center justify-center',
                cellClass: 'text-center justify-center'
            },
            {
                field: 'estado',
                header: 'ESTADO',
                headerClass: 'text-center justify-center',
                cellClass: 'text-center justify-center flex items-center justify-center',
                cellRenderer: (row: MappedUserRow) => ({
                    text: this.translateStatus(row.estado),
                    class: getStatusStyling(this.translateStatus(row.estado))
                })
            }
        ];
    }

    /**
     * Orquesta la carga de los metadatos iniciales necesarios para la pantalla
     * (como la lista de roles para los filtros y las estadísticas superiores).
     */
    private loadInitialMetaData(): void {
        this.loadRolesAsync();
        this.loadStatsDataAsync();
    }

    /**
     * Extrae de forma segura el nombre del rol del usuario a partir de la estructura
     * anidada que devuelve el backend.
     */
    private mapUserRole(user: User): string {
        // @ts-ignore - Assuming userRoles structure from backend
        return user.userRoles && user.userRoles.length > 0 ? user.userRoles[0].role?.name || 'Sin rol' : 'Sin rol';
    }

    /**
     * Transforma el usuario crudo del backend en el modelo visual MappedUserRow,
     * calculando iniciales, asignando colores al avatar y formateando fechas.
     */
    private mapUserRow(user: User, idx: number): MappedUserRow {
        const nombre = `${user.firstName} ${user.lastName || ''}`.trim();
        const iniciales = ((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase();
        const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
        const fechaCreacion = user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-ES', {
            year: 'numeric', month: '2-digit', day: '2-digit'
        }) : 'S/F';

        return {
            id: user.id,
            nombre,
            iniciales,
            identificacion: user.identification || 'S/I',
            mail: user.mail || 'S/E',
            telefono: user.phoneNumber || 'S/N',
            rol: this.mapUserRole(user),
            createdAt: fechaCreacion,
            estado: user.status === 'A' ? 'Activo' : 'Inactivo',
            avatarBg: color.bg,
            avatarText: color.text,
            rawUser: user
        };
    }

    translateStatus(status: string): string {
        if (status === 'Activo') return this._translocoService.translate('ecosystem_users.statusActive');
        if (status === 'Inactivo') return this._translocoService.translate('ecosystem_users.statusInactive');
        return status;
    }

    /**
     * Actualiza los títulos de las columnas y las opciones de los filtros
     * sin recargar la página cuando se detecta un cambio de idioma.
     */
    updateTranslations(): void {
        const oldAllLabel = this.allLabel();
        const translatedAll = this._translocoService.translate('ecosystem_users.filters.dropdowns.role.value') || 'Todas';
        
        const currentEstado = this.filterForm.controls.estado.value;
        const currentRol = this.filterForm.controls.rol.value;
        
        if (currentEstado === 'Todas' || currentEstado === oldAllLabel) {
            this.filterForm.controls.estado.setValue(translatedAll, { emitEvent: false });
        }
        if (currentRol === 'Todas' || currentRol === oldAllLabel) {
            this.filterForm.controls.rol.setValue(translatedAll, { emitEvent: false });
        }

        this.allLabel.set(translatedAll);
        
        this.estadosOptions.set([
            translatedAll,
            this._translocoService.translate('ecosystem_users.statusActive'),
            this._translocoService.translate('ecosystem_users.statusInactive')
        ]);
        
        this.rolesOptions.set([translatedAll, ...this._dbRoles]);
        
        // Actualizar headers inmutablemente para OnPush
        this.columnDefs = [
            { ...this.columnDefs[0], header: this._translocoService.translate('ecosystem_users.table.headers.user') },
            { ...this.columnDefs[1], header: this._translocoService.translate('ecosystem_users.table.headers.identification') || 'IDENTIFICACIÓN' },
            { ...this.columnDefs[2], header: this._translocoService.translate('ecosystem_users.table.headers.email') || 'CORREO' },
            { ...this.columnDefs[3], header: this._translocoService.translate('ecosystem_users.table.headers.phone') },
            { ...this.columnDefs[4], header: this._translocoService.translate('ecosystem_users.table.headers.role') },
            { ...this.columnDefs[5], header: this._translocoService.translate('ecosystem_users.table.headers.createdAt') || 'F. CREACIÓN' },
            { ...this.columnDefs[6], header: this._translocoService.translate('ecosystem_users.table.headers.status') }
        ];
    }

    /**
     * Llama al backend para obtener la lista de roles disponibles y llena
     * el filtro desplegable de Roles.
     */
    private async loadRolesAsync(): Promise<void> {
        try {
            const response = await firstValueFrom(
                this._rolesService.findAll(1, 100, {
                    status: ['A'],
                    'application.alias': ['geodispatch-admin', 'geodispatch-mobile', 'geodispatch-technicians']
                }, '')
            );
            const allNames = response?.data?.map((role: Role) => role.name) ?? [];
            this._dbRoles = [...new Set(allNames.filter((n: string) => !!n))];
            this.rolesOptions.set([this.allLabel(), ...this._dbRoles]);
        } catch (error) {
            SwalAlertService.showAlert('Error', ErrorUtils.getErrorMessage(error as HttpErrorResponse), 'error');
        }
    }

    /**
     * Llama al backend para obtener las estadísticas (usuarios totales, activos, etc.)
     * que se dibujan en las tarjetas superiores de la pantalla.
     */
    private async loadStatsDataAsync(): Promise<void> {
        try {
            const companyIdent = this._sessionService.user?.company?.['identification'] as string;
            if (companyIdent) {
                const summary = await firstValueFrom(this._usersService.getSummary(companyIdent));
                this.apiSummaryData.set(summary || []);
            }
        } catch (error) {
            console.error('Error loading stats users:', error);
            this.apiSummaryData.set([]);
        }
    }

    /**
     * filtros y búsqueda actuales, hace la petición paginada al backend y
     * actualiza los datos visuales de la tabla.
     */
    async loadTableData(): Promise<void> {
        this._spinner.show();
        this.isLoading.set(true);

        const filters = this._filterSignal() ?? {};
        const search = (this._searchSignal() || '').trim();
        const where: Record<string, unknown> = {};

        if (filters.estado && filters.estado !== this.allLabel()) {
            const activeLabel = this._translocoService.translate('ecosystem_users.statusActive');
            where['status'] = (filters.estado === 'Activo' || filters.estado === activeLabel) ? 'A' : 'I';
        }
        
        if (filters.rol && filters.rol !== this.allLabel()) {
            where['role.name'] = filters.rol;
        }

        try {
            const response = await firstValueFrom(
                this._usersService.findAll(
                    this.pageIndex(), 
                    this.pageSize(), 
                    where, 
                    search, 
                    'createdAt', 
                    'DESC'
                )
            );
            
            const mappedUsers = response.data.map((user: User, idx: number) => this.mapUserRow(user, idx));
            const usersWithActions = this.attachActionsToUsers(mappedUsers);

            this.dataSource.data = usersWithActions;
            this.totalRecords.set(response.total || 0);
            this.allUsers.set(mappedUsers); // Guardamos para la gráfica de barras

            // Actualizar el selectedUser si aún existe en la nueva tabla
            const currSelected = this.selectedUser();
            if (currSelected) {
                const updatedUser = usersWithActions.find(u => u.id === currSelected.id);
                this.selectedUser.set(updatedUser || null);
            }

            this._cdr.detectChanges(); // Forzar actualización de la vista

        } catch (error) {
            console.error('Error loading table users:', error);
            this.totalRecords.set(0);
            this.dataSource.data = [];
            this._cdr.detectChanges();
        } finally {
            this._spinner.hide();
            this.isLoading.set(false);
        }
    }

    /**
     * Agrega los botones de acción (Editar y Eliminar) a cada fila de la tabla,
     * definiendo sus iconos, colores y funciones a ejecutar.
     */
    private attachActionsToUsers(users: MappedUserRow[]): MappedUserRow[] {
        return users.map(usr => ({
            ...usr,
            actions: [
                {
                    label: this._translocoService.translate('ecosystem_users.detail.edit'),
                    svgIcon: 'eye',
                    class: 'text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer',
                    action: () => this.selectedUser.set(usr)
                },
                {
                    label: this._translocoService.translate('ecosystem_users.detail.edit'),
                    svgIcon: 'pencil',
                    class: 'text-gray-500 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer',
                    action: () => this.openUserFormModal(usr)
                },
                {
                    label: this._translocoService.translate('ecosystem_users.detail.delete'),
                    svgIcon: 'trash',
                    class: 'text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer',
                    action: () => this.deleteUser(usr)
                }
            ]
        }));
    }

    /**
     * Evento que se dispara al cambiar de página en el paginador.
     * Actualiza el Signal de página (lo que a su vez dispara loadTableData automáticamente).
     */
    onPageChange(page: number): void {
        this.pageIndex.set(page);
    }

    /**
     * Evento que se dispara al cambiar la cantidad de elementos por página.
     */
    onPageSizeChange(size: number): void {
        this.pageSize.set(size);
        this.pageIndex.set(1);
    }

    /**
     * Abre el modal lateral para Crear (si no recibe parámetros) o Editar un usuario.
     * Si el modal se cierra con éxito, recarga la tabla y las estadísticas.
     */
    async openUserFormModal(userToEdit?: MappedUserRow): Promise<void> {
        let dataToPass: Record<string, unknown> | null = null;

        if (userToEdit) {
            const user = userToEdit.rawUser;
            // @ts-ignore
            const roleId = user.userRoles && user.userRoles.length > 0 ? user.userRoles[0].role?.id : null;
            // @ts-ignore
            const idUserRole = user.userRoles && user.userRoles.length > 0 ? user.userRoles[0].id : null;
            
            dataToPass = {
                ...user,
                rol: roleId,
                idUserRole: idUserRole,
                estado: user.status === 'A' ? 'Activo' : 'Inactivo',
                telefono: user.phoneNumber
            };
        }

        const dialogRef = this._dialog.open(EditUsersComponent, {
            width: '500px',
            data: dataToPass,
            panelClass: 'custom-dialog-panel',
            disableClose: true
        });

        const result = await firstValueFrom(dialogRef.afterClosed());
        
        if (result === true) {
            this.loadTableData();
            this.loadStatsDataAsync();
            const messageKey = userToEdit ? 'ecosystem_users.messages.userUpdated' : 'ecosystem_users.messages.userCreated';
            const defaultMsg = userToEdit ? 'Usuario actualizado con éxito' : 'Usuario creado con éxito';
            SwalAlertService.showSuccess(this._translocoService.translate(messageKey) || defaultMsg);
        }
    }

    /**
     * Alterna el estado (Activo/Inactivo) del usuario seleccionado actualmente en el panel lateral
     * y guarda los cambios en el backend.
     */
    async toggleUserStatus(): Promise<void> {
        const currSelected = this.selectedUser();
        if (!currSelected) return;
        
        const newStatus = currSelected.estado === 'Activo' ? 'I' : 'A';

        try {
            await firstValueFrom(this._usersService.update(currSelected.id, {status: newStatus}));
            
            const updatedUser = { ...currSelected, estado: newStatus === 'A' ? 'Activo' : 'Inactivo' };
            this.selectedUser.set(updatedUser);
            
            this.loadTableData();
            this.loadStatsDataAsync();
            SwalAlertService.showSuccess(this._translocoService.translate('ecosystem_users.messages.statusUpdated'));
        } catch (error) {
            SwalAlertService.showAlert(
                this._translocoService.translate('ecosystem_users.messages.statusErrorTitle'), 
                ErrorUtils.getErrorMessage(error as HttpErrorResponse), 
                'error'
            );
        }
    }

    /**
     * Muestra una alerta de confirmación y, si es aceptada, elimina el usuario
     * de la base de datos y refresca la tabla.
     */
    async deleteUser(user: MappedUserRow): Promise<void> {
        const confirmMsg = this._translocoService.translate('ecosystem_users.detail.confirmDelete', {nombre: user.nombre});
        const dialogRef = this._dialog.open(SmallModalComponent, {
            data: {
                title: this._translocoService.translate('ecosystem_users.detail.delete') || 'Eliminar Usuario',
                message: confirmMsg
            }
        });

        const result = await firstValueFrom(dialogRef.afterClosed());
        
        if (result) {
            try {
                await firstValueFrom(this._usersService.delete(user.id));
                
                const currSelected = this.selectedUser();
                if (currSelected && currSelected.id === user.id) {
                    this.selectedUser.set(null);
                }
                
                this.loadTableData();
                this.loadStatsDataAsync();
                SwalAlertService.showSuccess(this._translocoService.translate('ecosystem_users.messages.userDeleted'));
            } catch (error) {
                SwalAlertService.showAlert(
                    this._translocoService.translate('ecosystem_users.messages.deleteErrorTitle'), 
                    ErrorUtils.getErrorMessage(error as HttpErrorResponse), 
                    'error'
                );
            }
        }
    }
}