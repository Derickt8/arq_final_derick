import { Component, OnInit, OnDestroy, Output, EventEmitter, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NominatimService } from '@/app/core/services/nominatim.service';
import { Subscription, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-address-autocomplete',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './address-autocomplete.component.html',
  styleUrl: './address-autocomplete.component.scss'
})
export class AddressAutocompleteComponent implements OnInit, OnDestroy {
  @Output() addressSelected = new EventEmitter<any>();

  searchControl = new FormControl('');
  suggestions: any[] = [];
  isLoading = false;
  showDropdown = false;
  hasError = false;
  activeIndex = -1;

  private searchSubscription?: Subscription;

  constructor(
    private elementRef: ElementRef,
    private nominatimService: NominatimService
  ) {}

  ngOnInit(): void {
    this.searchSubscription = this.searchControl.valueChanges.pipe(
      debounceTime(1000),
      distinctUntilChanged(),
      tap((value) => {
        if (value && value.trim().length >= 3) {
          this.isLoading = true;
          this.showDropdown = true;
          this.hasError = false;
        } else {
          this.suggestions = [];
          this.showDropdown = false;
          this.isLoading = false;
        }
      }),
      switchMap((value) => {
        if (!value || value.trim().length < 3) {
          return of([]);
        }
        // Llamada a Nominatim pidiendo hasta 5 resultados y con detalles desglosados
        return this.nominatimService.geocode(value, 5, true).pipe(
          catchError((err) => {
            console.error('Error fetching autocomplete suggestions:', err);
            this.hasError = true;
            this.isLoading = false;
            return of([]);
          })
        );
      })
    ).subscribe({
      next: (results) => {
        this.isLoading = false;
        this.suggestions = results || [];
        this.activeIndex = -1;
      },
      error: () => {
        this.isLoading = false;
        this.hasError = true;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
    }
  }

  onFocus(): void {
    if (this.searchControl.value && this.searchControl.value.trim().length >= 3) {
      this.showDropdown = true;
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showDropdown) {
      if (event.key === 'ArrowDown' && this.suggestions.length > 0) {
        this.showDropdown = true;
        event.preventDefault();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.suggestions.length > 0) {
        this.activeIndex = (this.activeIndex + 1) % this.suggestions.length;
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (this.suggestions.length > 0) {
        this.activeIndex = (this.activeIndex - 1 + this.suggestions.length) % this.suggestions.length;
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.activeIndex >= 0 && this.activeIndex < this.suggestions.length) {
        this.selectSuggestion(this.suggestions[this.activeIndex]);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.showDropdown = false;
    }
  }

  selectSuggestion(item: any): void {
    const normalized = this.normalizeAddress(item);
    
    // Actualizar el valor del input sin disparar una nueva búsqueda (emitEvent: false)
    this.searchControl.setValue(item.display_name, { emitEvent: false });
    this.showDropdown = false;
    this.suggestions = [];
    this.activeIndex = -1;

    // Emitir los datos formateados al componente padre
    this.addressSelected.emit(normalized);
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.suggestions = [];
    this.showDropdown = false;
    this.activeIndex = -1;
  }

  /**
   * Normaliza la respuesta irregular de Nominatim aplicando prioridades y fallbacks para Ecuador.
   */
  private normalizeAddress(item: any): any {
    const address = item.address || {};
    
    // Fallback prioritario para la Calle Principal (mainStreet)
    const mainStreet = address.road || 
                       address.pedestrian || 
                       address.amenity || 
                       address.industrial ||
                       address.construction || 
                       item.name || 
                       '';
                     
    // Fallback prioritario para la Calle Secundaria (secondaryStreet)
    // Se eligen zonas/barrios que no coincidan con la calle principal
    let secondaryStreet = '';
    const potentialSecondaries = [
      address.neighbourhood,
      address.suburb,
      address.quarter,
      address.city_district,
      address.city
    ];

    for (const val of potentialSecondaries) {
      if (val && val !== mainStreet) {
        secondaryStreet = val;
        break;
      }
    }

    // Ciudad y Provincia
    const city = address.city || address.town || address.village || address.county || 'Quito';
    const province = address.state || 'Pichincha';
    const cityAndProvince = `${city}, ${province}`;

    // Código Postal
    const postalCode = address.postcode || '';

    // Coordenadas
    const latitude = parseFloat(item.lat);
    const longitude = parseFloat(item.lon);

    return {
      mainStreet,
      secondaryStreet,
      cityAndProvince,
      postalCode,
      latitude,
      longitude,
      display_name: item.display_name
    };
  }
}
