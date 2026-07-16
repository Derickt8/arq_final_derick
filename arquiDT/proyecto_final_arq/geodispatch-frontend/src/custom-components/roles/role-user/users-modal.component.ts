import { Component, Inject, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { SearchCustomComponent } from '@/custom-components/forms/search-custom/search-custom.component';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { UsersService } from '@/app/core/administration/users-service/users.service';
import { DatePipe } from '@angular/common';
import { SwalAlertService } from '@/utils/notifications';
import { ErrorUtils } from '@/utils/error.utils';
import { debounceTime, distinctUntilChanged } from 'rxjs';

interface AssignedUser {
  id: string;
  nombre: string;
  iniciales: string;
  email: string;
  estado: 'Activo' | 'Inactivo';
  fechaAsignacion: string;
  avatarBg: string;
  avatarText: string;
  idUserRole?: string;
}

@Component({
  selector: 'app-role-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    SearchCustomComponent,
    TranslocoPipe
  ],
  providers: [DatePipe],
  templateUrl: './users-modal.component.html',
  styleUrl: './users-modal.component.scss'
})
export class UsersModalComponent implements OnInit {
  roleName: string = '';
  searchControl = new FormControl('');
  isLoading = false;
  
  assignedUsers: AssignedUser[] = [];
  filteredUsers: AssignedUser[] = [];

  private _usersService = inject(UsersService);
  private datePipe = inject(DatePipe);
  private cdr = inject(ChangeDetectorRef);

  constructor(
    public dialogRef: MatDialogRef<UsersModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { idRole: string; rol: string; descripcion: string },
    private translocoService: TranslocoService
  ) {
    this.roleName = data.rol;
  }

  ngOnInit(): void {
    this.loadUsers();

    // Suscripción al buscador conectado al backend
    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(value => {
      this.loadUsers(value || '');
    });
  }

  loadUsers(searchTerm?: string): void {
    if (!this.data.idRole) return;
    
    this.isLoading = true;
    this.cdr.detectChanges();

    this._usersService.findUsersByRole(this.data.idRole, searchTerm).subscribe({
      next: (res) => {
        try {
          const AVATAR_COLORS = [
            { bg: 'bg-blue-100 dark:bg-blue-950/40', text: 'text-blue-800 dark:text-blue-300' },
            { bg: 'bg-green-100 dark:bg-green-950/40', text: 'text-green-800 dark:text-green-300' },
            { bg: 'bg-purple-100 dark:bg-purple-950/40', text: 'text-purple-800 dark:text-purple-300' },
            { bg: 'bg-orange-100 dark:bg-orange-950/40', text: 'text-orange-800 dark:text-orange-300' },
            { bg: 'bg-zinc-100 dark:bg-zinc-800/40', text: 'text-zinc-800 dark:text-zinc-300' },
          ];

          const responseData = res?.data || res || [];
          const dataArray = Array.isArray(responseData) ? responseData : (responseData.data || []);

          this.assignedUsers = dataArray.map((userRole: any, index: number) => {
            const u = userRole.user || {};
            const nombre = `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Sin Nombre';
            const iniciales = ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || 'U';
            const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
            
            return {
              id: u.id || '',
              idUserRole: userRole.id,
              nombre,
              iniciales,
              email: u.mail || 'Sin correo',
              estado: u.status === 'A' ? 'Activo' : 'Inactivo',
              fechaAsignacion: userRole.createdAt ? (this.datePipe.transform(userRole.createdAt, 'dd MMM yyyy') || '') : '',
              avatarBg: color.bg,
              avatarText: color.text
            };
          });
          
          this.filteredUsers = [...this.assignedUsers];
        } catch (e) {
          console.error('Error processing users data:', e, res);
        } finally {
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('Error fetching users by role:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }



  onClose(): void {
    this.dialogRef.close();
  }

  async revokeUser(user: AssignedUser): Promise<void> {
    if (!user.idUserRole) return;

    const isConfirmed = await SwalAlertService.confirm(
      '¿Revocar acceso?',
      `¿Estás seguro de que deseas revocar el rol a ${user.nombre}?`,
      'Sí, revocar',
      'Cancelar',
      'warning'
    );

    if (isConfirmed) {
      this.isLoading = true;
      this.cdr.detectChanges();

      this._usersService.revokeRole(user.idUserRole).subscribe({
        next: () => {
          SwalAlertService.showSuccess('El usuario ha sido removido del rol correctamente.', '¡Revocado!');
          this.loadUsers();
        },
        error: (err) => {
          SwalAlertService.showError(ErrorUtils.getErrorMessage(err), 'Error al revocar');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  translateStatus(status: string): string {
    if (status === 'Activo') {
      return this.translocoService.translate('ecosystem_users.statusActive');
    }
    if (status === 'Inactivo') {
      return this.translocoService.translate('ecosystem_users.statusInactive');
    }
    return status;
  }
}
