import { Component, OnInit, inject, HostListener, ElementRef, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgxSpinnerService } from 'ngx-spinner';

import { MapCustomComponent } from '@/custom-components/maps/map-custom/map-custom.component';
import { AddressAutocompleteComponent } from '@/custom-components/forms/address-autocomplete/address-autocomplete.component';
import { UsersService } from '@/app/core/administration/users-service/users.service';
import { User } from '@/app/core/administration/users-service/users.types';
import { AddressService } from '@/app/core/administration/address-service/address.service';
import { NominatimService } from '@/app/core/services/nominatim.service';
import { ErrorUtils } from '@/utils/error.utils';
import { SwalAlertService } from '@/utils/notifications';
import { HttpErrorResponse } from '@angular/common/http';

interface AddressItem {
    id: string;
    idUser: string;
    address: string;
    addressAs?: string;
    landmark?: string;
    locality: string;
    latitude: number;
    longitude: number;
    isDefault: boolean;
}

@Component({
  selector: 'app-list-addresses',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MapCustomComponent,
    AddressAutocompleteComponent
  ],
  templateUrl: './list-addresses.html',
  styleUrl: './list-addresses.scss'
})
export class ListAddresses implements OnInit {
  private readonly _usersService = inject(UsersService);
  private readonly _addressService = inject(AddressService);
  private readonly nominatimService = inject(NominatimService);
  private readonly translocoService = inject(TranslocoService);
  private readonly _spinner = inject(NgxSpinnerService);
  private readonly _elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  form!: FormGroup;
  readonly isSaving = signal(false);
  readonly lat = signal(-0.1807);
  readonly lng = signal(-78.4678);
  readonly currentSearchAddress = signal('Selecciona una ubicación...');
  readonly loadingUsers = signal(false);
  readonly isAddressDropdownOpen = signal(false);

  readonly users = signal<{ id: string; nombre: string }[]>([]);
  readonly userAddresses = signal<AddressItem[]>([]);

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!this._elementRef.nativeElement.querySelector('.address-dropdown-container')?.contains(target)) {
      this.isAddressDropdownOpen.set(false);
    }
  }

  AddressDropDownMenu(): void {
    this.isAddressDropdownOpen.update(prev => !prev);
  }

  selectAddressOption(addressId: string): void {
    this.form.patchValue({ selectedAddressId: addressId });
    this.isAddressDropdownOpen.set(false);
  }

  getSelectedAddressDisplay(): { icon: string; title: string; subtitle: string; color: string } {
    const id = this.form.get('selectedAddressId')?.value;
    if (!id || id === 'NEW') {
      return { icon: 'plus', title: 'Ingresar nueva ubicación en el mapa', subtitle: '', color: 'text-blue-500' };
    }
    const addr = this.userAddresses().find(a => a.id === id);
    if (addr) {
      return {
        icon: addr.isDefault ? 'star' : 'map-pin',
        title: addr.addressAs || addr.locality || 'Dirección Guardada',
        subtitle: addr.isDefault ? 'Principal' : 'Secundaria',
        color: addr.isDefault ? 'text-amber-500' : 'text-gray-500'
      };
    }
    return { icon: 'map-pin', title: 'Seleccionar...', subtitle: '', color: 'text-gray-400' };
  }

  ngOnInit(): void {
    this.form = new FormGroup({
      idUser:            new FormControl('', Validators.required),
      selectedAddressId: new FormControl('NEW'),
      address:           new FormControl('', Validators.required),
      addressAs:         new FormControl(''),
      landmark:          new FormControl(''),
      locality:          new FormControl(''),
      latitude:          new FormControl(this.lat(), Validators.required),
      longitude:         new FormControl(this.lng(), Validators.required),
      isDefault:         new FormControl(false),
    });

    this.updateCoordinates(this.lat(), this.lng());
    this.loadUsers();

    // Escuchar cambios reactivos usando takeUntilDestroyed para evitar fugas de memoria
    this.form.get('idUser')?.valueChanges.pipe(
        takeUntilDestroyed(this.destroyRef)
    ).subscribe(userId => {
      if (userId) this.findAddressByIdUser(userId);
    });

    this.form.get('selectedAddressId')?.valueChanges.pipe(
        takeUntilDestroyed(this.destroyRef)
    ).subscribe(addressId => {
      if (addressId) this.onAddressSelectionChange(addressId);
    });
  }

  private async loadUsers(): Promise<void> {
    this.loadingUsers.set(true);
    try {
      const response = await firstValueFrom(
          this._usersService.findAll(1, 100, { status: ['A'] })
      );
      this.users.set((response?.data || []).map((u: User) => ({
        id:     u.id,
        nombre: `${u.firstName || ''} ${u.lastName || ''}`.trim()
      })));
    } catch {
      SwalAlertService.showAlert('Error', 'No se pudo cargar la lista de usuarios.', 'error');
    } finally {
      this.loadingUsers.set(false);
    }
  }

  private async findAddressByIdUser(userId: string): Promise<void> {
    this._spinner.show();
    try {
      const response = await firstValueFrom(
          this._addressService.findAll(1, 15, { idUser: userId }, undefined, 'createdAt', 'desc')
      );

        const addresses = (response?.data || []) as AddressItem[];
      this.userAddresses.set(addresses);

      if (addresses.length > 0) {
        const addr = addresses.find(a => a.isDefault) || addresses[0];

        this.lat.set(addr.latitude ?? this.lat());
        this.lng.set(addr.longitude ?? this.lng());
        this.currentSearchAddress.set(addr.address || '');

        this.form.patchValue({
          selectedAddressId: addr.id || 'NEW',
          address:   addr.address || '',
          addressAs: addr.addressAs || '',
          landmark:  addr.landmark || '',
          locality:  addr.locality || '',
          latitude:  this.lat(),
          longitude: this.lng(),
          isDefault: addr.isDefault || false
        }, { emitEvent: false });

        SwalAlertService.showSuccess('Dirección precargada desde la base de datos', 'toast');
      } else {
        this.form.patchValue({
          selectedAddressId: 'NEW',
          address: '', addressAs: '', landmark: '', locality: '',
          latitude: this.lat(), longitude: this.lng(), isDefault: false
        }, { emitEvent: false });
      }
    } catch {
      SwalAlertService.showAlert('Error', 'No se pudo cargar la dirección del usuario.', 'error');
    } finally {
      this._spinner.hide();
    }
  }

  private onAddressSelectionChange(addressId: string): void {
    if (addressId === 'NEW') {
      this.form.patchValue({
        address: '', addressAs: '', landmark: '', locality: '',
        isDefault: false
      });
      SwalAlertService.showSuccess('Modo Nueva Dirección', 'toast');
    } else {
      const addr = this.userAddresses().find(a => a.id === addressId);
      if (addr) {
        this.lat.set(addr.latitude ?? this.lat());
        this.lng.set(addr.longitude ?? this.lng());
        this.currentSearchAddress.set(addr.address || '');
        this.form.patchValue({
          address:   addr.address || '',
          addressAs: addr.addressAs || '',
          landmark:  addr.landmark || '',
          locality:  addr.locality || '',
          latitude:  this.lat(),
          longitude: this.lng(),
          isDefault: addr.isDefault || false
        }, { emitEvent: false });
        SwalAlertService.showSuccess(`Dirección cargada`, 'toast');
      }
    }
  }

  onCoordinatesChange(event: { lat: number; lng: number }): void {
    this.updateCoordinates(event.lat, event.lng);
  }

  updateCoordinates(lat: number, lng: number): void {
    this.lat.set(lat);
    this.lng.set(lng);
    this.form.patchValue({ latitude: lat, longitude: lng });

    this.nominatimService.reverseGeocode(lat, lng).pipe(
        takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (response) => {
        if (response?.address) {
          const road      = response.address.road || response.address.pedestrian || response.address.suburb || response.name || '';
          const city      = response.address.city || response.address.town || response.address.village || 'Quito';
          const province  = response.address.state || 'Pichincha';
          const fullAddr  = response.display_name || `${road}, ${city}, ${province}`;

          this.form.patchValue({
            address:  fullAddr,
            locality: `${city}, ${province}`,
          });
          this.currentSearchAddress.set(fullAddr);
        }
      },
      error: (err) => console.error('Error reverse geocoding:', err)
    });
  }

  onAddressSelected(normalizedData: { latitude: number, longitude: number, mainStreet?: string, cityAndProvince?: string, display_name?: string }): void {
    const { latitude, longitude, mainStreet, cityAndProvince, display_name } = normalizedData;
    this.lat.set(latitude);
    this.lng.set(longitude);
    this.form.patchValue({
      address:   display_name || `${mainStreet}, ${cityAndProvince}`,
      locality:  cityAndProvince || '',
      latitude,
      longitude
    });
    this.currentSearchAddress.set(display_name || `${mainStreet}, ${cityAndProvince}`);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      SwalAlertService.showAlert('Formulario incompleto', 'Por favor llena todos los campos requeridos.', 'warning');
      return;
    }
    if (this.isSaving()) return;

    this.isSaving.set(true);
    const selectedId = this.form.get('selectedAddressId')?.value;
    const isNew = selectedId === 'NEW';
    const userId = this.form.get('idUser')?.value;

    SwalAlertService.showLoadingAlert(isNew ? 'Registrando dirección...' : 'Actualizando dirección...');

    const payload = this.form.getRawValue();
    delete payload.selectedAddressId;

    const request$ = isNew 
        ? this._addressService.create(payload) 
        : this._addressService.update(selectedId, payload);

    request$.pipe(
        finalize(() => this.isSaving.set(false))
    ).subscribe({
      next: () => {
        SwalAlertService.showSuccess(isNew ? 'Dirección registrada exitosamente' : 'Dirección actualizada exitosamente');
        
        // Recargar las direcciones del usuario para que el mapa y el menú se actualicen
        if (userId) {
          this.findAddressByIdUser(userId);
        } else {
          this.form.reset({
            latitude: this.lat(),
            longitude: this.lng(),
            isDefault: false,
            idUser: '',
            selectedAddressId: 'NEW'
          });
        }
      },
      error: (err: HttpErrorResponse) => {
        SwalAlertService.showAlert('Error al guardar', ErrorUtils.getErrorMessage(err), 'error');
      }
    });
  }
}