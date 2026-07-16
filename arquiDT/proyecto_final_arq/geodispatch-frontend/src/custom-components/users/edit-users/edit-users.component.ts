import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { RolesService } from '@/app/core/administration/roles-service/roles.service';
import { UsersService } from '@/app/core/administration/users-service/users.service';
import { SessionService } from '@/app/core/auth/session.service';
import { ErrorUtils } from '@/utils/error.utils';
import { SwalAlertService } from '@/utils/notifications';

@Component({
  selector: 'app-edit-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatIconModule, MatButtonModule, TranslocoPipe],
  templateUrl: './edit-users.component.html',
  styleUrl: './edit-users.component.scss'
})
export class EditUsersComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  applicationsList: any[] = [];
  availableRoles: any[] = [];
  allRolesData: any[] = [];

  private _rolesService = inject(RolesService);
  private _usersService = inject(UsersService);
  private _sessionService = inject(SessionService);
  private translocoService = inject(TranslocoService);

  constructor(
      public dialogRef: MatDialogRef<EditUsersComponent>,
      @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data;

    this.form = new FormGroup({
      firstName: new FormControl(this.data?.firstName || '', [Validators.required, Validators.maxLength(100)]),
      lastName: new FormControl(this.data?.lastName || '', [Validators.required, Validators.maxLength(100)]),
      email: new FormControl(this.data?.email || '', [Validators.required, Validators.email, Validators.maxLength(150)]),
      telefono: new FormControl(this.data?.telefono || '', [Validators.required, Validators.minLength(10), Validators.maxLength(10), Validators.pattern('^[0-9]{10}$')]),
      application: new FormControl(this.data?.application?.id || '', Validators.required),
      rol: new FormControl({ value: this.data?.rol?.id || '', disabled: !this.isEditMode && !this.data?.application?.id }, Validators.required),
      identification: new FormControl(this.data?.identification || '', this.isEditMode ? [] : [Validators.required, Validators.minLength(10), Validators.maxLength(10), Validators.pattern('^[0-9]{10}$')]),
      dateOfBirth: new FormControl(this.data?.dateOfBirth || '', this.isEditMode ? [] : [Validators.required])
    });

    this.loadInitialData();
  }

  loadInitialData(): void {
    this._rolesService.findAll(1, 100).subscribe({
      next: (response) => {
        this.allRolesData = response?.data || [];
        const appsMap = new Map();

        this.allRolesData.forEach(role => {
          if (role.application && !appsMap.has(role.application.id)) {
            appsMap.set(role.application.id, role.application);
          }
        });

        this.applicationsList = Array.from(appsMap.values());

        if (this.isEditMode && this.data?.application?.id) {
          this.onApplicationChange(this.data.application.id);
        }
      },
      error: (err) => SwalAlertService.showAlert('Error', ErrorUtils.getErrorMessage(err), 'error')
    });
  }
  onApplicationChange(appId: string): void {
    this.form.get('rol')?.reset();
    if (!appId) {
      this.form.get('rol')?.disable();
      this.availableRoles = [];
      return;
    }
    this.form.get('rol')?.enable();
    this.availableRoles = this.allRolesData.filter(r => r.application?.id === appId);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const firstName = (value.firstName || '').trim();
    const lastName = (value.lastName || '').trim();

    if (this.isEditMode) {
      this._usersService.update(this.data.id, { firstName, lastName, mail: value.email, phoneNumber: value.telefono }).subscribe({
        next: () => {
          const roleObs = this.data.idUserRole ? this._usersService.updateRole(this.data.idUserRole, value.rol) : this._usersService.assignRole(this.data.id, value.rol);
          roleObs.subscribe(() => {
            SwalAlertService.showSuccess(this.translocoService.translate('ecosystem_users.messages.userAndRoleUpdated'), 'Éxito');
            this.dialogRef.close(true);
          });
        },
        error: (err) => SwalAlertService.showAlert('Error', ErrorUtils.getErrorMessage(err), 'error')
      });
    } else {
      const idCompany = this._sessionService.user?.company?.['id'];
      this._usersService.create({
        idCompany,
        username: this.generateUsername(firstName, lastName),
        firstName, lastName,
        identification: value.identification,
        countryCode: '+593',
        phoneNumber: value.telefono,
        mail: value.email,
        dateOfBirth: value.dateOfBirth,
        status: 'A'
      }).subscribe({
        next: (newUser) => {
          this._usersService.assignRole(newUser.id, value.rol).subscribe(() => {
            SwalAlertService.showSuccess(this.translocoService.translate('ecosystem_users.messages.userAndRoleCreated'), 'Éxito');
            this.dialogRef.close(true);
          });
        },
        error: (err) => SwalAlertService.showAlert('Error', ErrorUtils.getErrorMessage(err), 'error')
      });
    }
  }

  private generateUsername(f: string, l: string): string {
    const c = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return `${c(f).substring(0, 3)}${c(l).substring(0, 3)}${Math.floor(Math.random() * 900) + 100}`;
  }

  // Métodos auxiliares para los inputs
  onlyNumbers(e: KeyboardEvent): void { if (!/^[0-9]$/.test(e.key) && !['Backspace', 'Tab'].includes(e.key)) e.preventDefault(); }

  onNumericInput(e: Event, c: string): void {
    const i = e.target as HTMLInputElement;
    i.value = i.value.replace(/[^0-9]/g, '');
    this.form.get(c)?.setValue(i.value, { emitEvent: false });
  }

  onTextInput(e: Event, c: string, m: number): void {
    const i = e.target as HTMLInputElement;
    if (i.value.length > m) i.value = i.value.slice(0, m);
    this.form.get(c)?.setValue(i.value, { emitEvent: false });
  }

  onCancel(): void { this.dialogRef.close(); }
}