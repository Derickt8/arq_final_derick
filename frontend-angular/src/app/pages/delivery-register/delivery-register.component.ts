import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

declare var L: any;

@Component({
  selector: 'app-delivery-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './delivery-register.component.html',
  styleUrls: ['./delivery-register.component.css']
})
export class DeliveryRegisterComponent implements OnInit, AfterViewInit {
  @ViewChild('searchInput') searchInput!: ElementRef;

  customer = '';
  destination = '';
  reference = '';
  message = '';
  isLoading = false;
  
  users: any[] = [];
  filteredUsers: any[] = [];
  
  searchResults: any[] = [];
  isSearching = false;
  searchTimeout: any;

  map: any;
  marker: any;

  constructor(private apiService: ApiService) {}

  async ngOnInit() {
    try {
      this.users = await this.apiService.getUsers();
    } catch (e) {
      console.error('Error fetching users:', e);
    }
  }

  ngAfterViewInit() {
    this.initMap();
  }

  initMap() {
    this.map = L.map('map', { zoomControl: false }).setView([4.6097, -74.0817], 12); 
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(this.map);
  }

  focusSearch() {
    if (this.searchInput) {
      this.searchInput.nativeElement.focus();
    }
  }

  clearAll() {
    this.customer = '';
    this.destination = '';
    this.reference = '';
    this.message = '';
    this.filteredUsers = [];
    if (this.marker) {
      this.map.removeLayer(this.marker);
      this.marker = null;
    }
    if (this.searchInput) {
      this.searchInput.nativeElement.value = '';
    }
  }

  filterUsers() {
    if (!this.customer) {
      this.filteredUsers = this.users;
      return;
    }
    const term = this.customer.toLowerCase();
    this.filteredUsers = this.users.filter(u => u.name.toLowerCase().includes(term));
  }

  selectUser(u: any) {
    this.customer = u.name;
    this.destination = u.address;
    this.filteredUsers = []; 
    
    if (this.searchInput) {
      this.searchInput.nativeElement.value = u.address.split(',')[0];
    }
    
    if (u.lat && u.lon) {
      const lat = parseFloat(u.lat);
      const lon = parseFloat(u.lon);
      this.map.flyTo([lat, lon], 16, { animate: true, duration: 1.5 });
      if (this.marker) this.map.removeLayer(this.marker);
      this.marker = L.marker([lat, lon]).addTo(this.map)
        .bindPopup(`<b style="font-family: Inter;">${u.name}</b><br>${u.address}`).openPopup();
    }
  }

  onSearchInput(event: any) {
    const query = event.target.value;
    
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    
    if (!query || query.length < 3) {
      this.searchResults = [];
      return;
    }

    this.isSearching = true;
    this.searchTimeout = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(query)}&limit=5`);
        this.searchResults = await res.json();
      } catch (e) {
        console.error(e);
      }
      this.isSearching = false;
    }, 400); 
  }

  selectLocation(result: any) {
    this.destination = result.display_name;
    this.searchResults = []; 
    
    if (this.searchInput) {
      this.searchInput.nativeElement.value = result.display_name.split(',')[0];
    }
    
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    
    this.map.flyTo([lat, lon], 16, { animate: true, duration: 1.5 });
    
    if (this.marker) this.map.removeLayer(this.marker);
    this.marker = L.marker([lat, lon]).addTo(this.map)
      .bindPopup(`<b style="font-family: Inter;">${result.display_name.split(',')[0]}</b>`).openPopup();
  }

  async createOrder() {
    if (!this.customer || !this.destination) {
      this.message = 'Faltan campos obligatorios.';
      return;
    }
    this.isLoading = true;
    try {
      const res = await this.apiService.createOrder({
        customer: this.customer,
        destination: this.destination,
        reference: this.reference
      });
      this.message = `¡Orden #${res.order?.id} generada y despachada!`;
      
      this.customer = '';
      this.reference = '';
    } catch (error) {
      this.message = 'Error al crear la orden. Verifica el backend.';
      console.error(error);
    }
    this.isLoading = false;
  }
}
