import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NominatimService } from '@/app/core/services/nominatim.service';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AddressAutocompleteComponent } from '@/custom-components/forms/address-autocomplete/address-autocomplete.component';
import { MapCustomComponent } from '@/custom-components/maps/map-custom/map-custom.component';

@Component({
  selector: 'app-add-address-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    TranslocoPipe,
    AddressAutocompleteComponent,
    MapCustomComponent
  ],
  templateUrl: './add-address-modal.component.html',
  styleUrl: './add-address-modal.component.scss'
})
export class AddAddressModalComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  
  // Coordenadas geográficas iniciales (Quito, Ecuador)
  lat = -0.1807;
  lng = -78.4678;
  currentSearchAddress = 'Av. 10 de Agosto y N24-A, Quito';

  // Usuarios simulados para la asignación
  users = [
    { id: 1, nombre: 'Juan Pérez' },
    { id: 2, nombre: 'María López' },
    { id: 3, nombre: 'Carlos Gómez' },
    { id: 4, nombre: 'Ana Rodríguez' },
    { id: 5, nombre: 'Luis Martínez' },
    { id: 6, nombre: 'Paula Torres' },
    { id: 7, nombre: 'Sofía Castro' },
    { id: 8, nombre: 'Pedro Ruiz' }
  ];

  constructor(
    public dialogRef: MatDialogRef<AddAddressModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private nominatimService: NominatimService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data;
    
    // Inicializar el formulario reactivo con campos de parameters.json
    this.form = new FormGroup({
      mainStreet: new FormControl(this.data?.mainStreet || '', Validators.required),
      secondaryStreet: new FormControl(this.data?.secondaryStreet || ''),
      cityAndProvince: new FormControl(this.data?.cityAndProvince || '', Validators.required),
      latitude: new FormControl(this.data?.latitude || this.lat, Validators.required),
      longitude: new FormControl(this.data?.longitude || this.lng, Validators.required),
      locationReference: new FormControl(this.data?.locationReference || ''),
      postalCode: new FormControl(this.data?.postalCode || '', Validators.required),
      assignedUser: new FormControl(this.data?.assignedUser || '', Validators.required),
      tipo: new FormControl(this.data?.tipo || 'Secundario')
    });

    if (this.isEditMode && this.data) {
      this.lat = this.data.latitude || -0.1807;
      this.lng = this.data.longitude || -78.4678;
      this.currentSearchAddress = `${this.data.mainStreet} y ${this.data.secondaryStreet}, ${this.data.cityAndProvince}`;
    } else {
      // Si es modo creación, hacer el primer reverse geocoding para inicializar los campos
      this.updateCoordinates(this.lat, this.lng);
    }
  }

  onCoordinatesChange(event: { lat: number; lng: number }): void {
    this.updateCoordinates(event.lat, event.lng);
  }

  /**
   * Actualiza las coordenadas y ejecuta la geocodificación inversa con Nominatim
   */
  updateCoordinates(lat: number, lng: number): void {
    this.lat = lat;
    this.lng = lng;
    this.form.patchValue({
      latitude: lat,
      longitude: lng
    });

    // Realizar llamada a la API de Nominatim
    this.nominatimService.reverseGeocode(lat, lng).subscribe({
      next: (response) => {
        if (response && response.address) {
          const road = response.address.road || response.address.pedestrian || response.address.suburb || response.name || 'Calle sin nombre';
          const secondary = response.address.neighbourhood || response.address.quarter || response.address.suburb || '';
          
          const city = response.address.city || response.address.town || response.address.village || 'Quito';
          const province = response.address.state || 'Pichincha';
          const cityAndProvince = `${city}, ${province}`;

          // Bindear valores al formulario reactivo
          this.form.patchValue({
            mainStreet: road,
            secondaryStreet: secondary,
            cityAndProvince: cityAndProvince,
            postalCode: response.address.postcode || this.form.value.postalCode || ''
          });

          // Actualizar texto del overlay
          this.currentSearchAddress = response.display_name || `${road} y ${secondary}, ${cityAndProvince}`;
        }
      },
      error: (err) => {
        console.error('Error reverse geocoding with Nominatim:', err);
      }
    });
  }

  /**
   * Busca una dirección y posiciona el mapa y marcador en las coordenadas correspondientes
   */
  searchAddress(query: string): void {
    if (!query || !query.trim()) return;

    this.nominatimService.geocode(query).subscribe({
      next: (results) => {
        if (results && results.length > 0) {
          const bestMatch = results[0];
          const lat = parseFloat(bestMatch.lat);
          const lng = parseFloat(bestMatch.lon);

          this.updateCoordinates(lat, lng);
        } else {
          alert('No se pudo encontrar esa dirección en el mapa. Intenta con otra referencia.');
        }
      },
      error: (err) => {
        console.error('Error geocoding with Nominatim:', err);
      }
    });
  }

  /**
   * Maneja la dirección seleccionada desde el componente autocomplete predictivo.
   * Centra el mapa, desplaza el marcador y actualiza el formulario.
   */
  onAddressSelected(normalizedData: any): void {
    const { latitude, longitude, mainStreet, secondaryStreet, cityAndProvince, postalCode, display_name } = normalizedData;
    
    this.lat = latitude;
    this.lng = longitude;
    
    // Bindear valores al formulario reactivo y asegurar que sigan habilitados y editables
    this.form.patchValue({
      mainStreet: mainStreet || '',
      secondaryStreet: secondaryStreet || '',
      cityAndProvince: cityAndProvince || '',
      postalCode: postalCode || '',
      latitude: latitude,
      longitude: longitude
    });

    // Actualizar el texto que se muestra en el modal (overlay)
    this.currentSearchAddress = display_name || `${mainStreet} y ${secondaryStreet}, ${cityAndProvince}`;
  }

  /**
   * Cambia el tipo de dirección entre Principal y Secundario
   */
  setTipoDireccion(tipo: 'Principal' | 'Secundario'): void {
    this.form.patchValue({ tipo });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Devolver los datos estructurados idénticos a parameters.json al componente padre
    const addressData = {
      ...this.form.value,
      estado: this.data?.estado || 'Verificado'
    };

    this.dialogRef.close(addressData);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
