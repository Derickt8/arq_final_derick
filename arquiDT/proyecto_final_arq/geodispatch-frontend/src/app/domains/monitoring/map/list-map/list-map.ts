import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MapCustomComponent, CustomMapMarker } from '@/custom-components/maps/map-custom/map-custom.component';

interface OrderItem {
  id: string;
  name: string;
  type: 'Estándar' | 'Express';
  deviceType: 'Moto' | 'Auto';
  value: string; // Representa el costo total del pedido
  latitude: number;
  longitude: number;
  status: 'Pendiente' | 'En Camino' | 'Entregado' | 'Cancelado';
  zone: string;
  lastUpdated: string;
}

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatDialogModule, MapCustomComponent],
  templateUrl: './list-map.html',
  styleUrl: './list-map.scss'
})
export class ListMap implements OnInit {
  devices: OrderItem[] = [
    {
      id: 'ped-1',
      name: 'Pedido #1024 (Juan Pérez)',
      type: 'Express',
      deviceType: 'Moto',
      value: '$24.50',
      latitude: -0.1800,
      longitude: -78.4680,
      status: 'En Camino',
      zone: 'Quito - Sector Norte',
      lastUpdated: 'Hace 5 min'
    },
    {
      id: 'ped-2',
      name: 'Pedido #1025 (María Gómez)',
      type: 'Estándar',
      deviceType: 'Auto',
      value: '$45.10',
      latitude: -0.1905,
      longitude: -78.4870,
      status: 'Pendiente',
      zone: 'Quito - Sector Sur',
      lastUpdated: 'Hace 12 min'
    },
    {
      id: 'ped-3',
      name: 'Pedido #1026 (Carlos Ruiz)',
      type: 'Express',
      deviceType: 'Moto',
      value: '$15.00',
      latitude: -0.1750,
      longitude: -78.4550,
      status: 'Entregado',
      zone: 'Quito - Centro Norte',
      lastUpdated: 'Hace 1 hora'
    },
    {
      id: 'ped-4',
      name: 'Pedido #1027 (Ana Martínez)',
      type: 'Estándar',
      deviceType: 'Auto',
      value: '$82.90',
      latitude: -0.2100,
      longitude: -78.4900,
      status: 'En Camino',
      zone: 'Quito - Cumbayá',
      lastUpdated: 'Activo'
    }
  ];

  filteredDevices: OrderItem[] = [];
  leafletMarkers: CustomMapMarker[] = [];
  selectedDevice: OrderItem | null = null;

  activeFilter: 'Todos' | 'Estándar' | 'Express' = 'Todos';
  searchQuery = '';

  mapCenterLat = -0.1807;
  mapCenterLng = -78.4678;
  mapZoom = 13;
  autoFitBounds = true;

  isEditing = false;
  editFormValues = {
    name: '',
    zone: '',
    latitude: 0,
    longitude: 0,
    status: '' as 'Pendiente' | 'En Camino' | 'Entregado' | 'Cancelado',
    value: ''
  };

  @ViewChild('deviceDetailModal') deviceDetailModal!: TemplateRef<any>;

  constructor(private dialog: MatDialog) {}

  ngOnInit(): void {
    const saved = localStorage.getItem('geodispatch_orders');
    if (saved) {
      try {
        this.devices = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse geodispatch_orders', e);
      }
    }
    this.filterDevices();
    if (this.devices.length > 0) {
      this.selectedDevice = this.devices[0];
      this.buildMapMarkers();
    }
  }

  setFilter(filter: 'Todos' | 'Estándar' | 'Express'): void {
    this.activeFilter = filter;
    this.autoFitBounds = true;
    this.filterDevices();
  }

  onSearchInput(): void {
    this.autoFitBounds = true;
    this.filterDevices();
  }

  filterDevices(): void {
    this.filteredDevices = this.devices.filter((order) => {
      const matchesFilter = this.activeFilter === 'Todos' || order.type === this.activeFilter;
      const matchesSearch =
        order.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        order.zone.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
    this.buildMapMarkers();
  }

  buildMapMarkers(): void {
    this.leafletMarkers = this.filteredDevices.map((d) => ({
      id: d.id,
      latitude: d.latitude,
      longitude: d.longitude,
      isPrimary: this.selectedDevice?.id === d.id,
      title: d.name,
      subtitle: `${d.type} • ${d.zone} (${d.status})`
    }));
  }

  selectDevice(order: OrderItem): void {
    this.selectedDevice = order;
    this.autoFitBounds = false;
    this.mapCenterLat = order.latitude;
    this.mapCenterLng = order.longitude;
    this.mapZoom = 15;
    this.buildMapMarkers();
  }

  onMarkerClicked(marker: CustomMapMarker): void {
    const found = this.devices.find((d) => d.id === marker.id);
    if (found) {
      this.selectedDevice = found;
      this.autoFitBounds = false;
      this.buildMapMarkers();
      this.openDetailModal();
    }
  }

  openDetailModal(): void {
    this.isEditing = false;
    this.dialog.open(this.deviceDetailModal, {
      width: '450px',
      panelClass: 'custom-dialog-panel'
    });
  }

  closeModal(): void {
    this.dialog.closeAll();
  }

  startEditing(): void {
    if (!this.selectedDevice) return;
    this.editFormValues = {
      name: this.selectedDevice.name,
      zone: this.selectedDevice.zone,
      latitude: this.selectedDevice.latitude,
      longitude: this.selectedDevice.longitude,
      status: this.selectedDevice.status,
      value: this.selectedDevice.value
    };
    this.isEditing = true;
  }

  saveDeviceEdit(): void {
    if (!this.selectedDevice) return;

    this.selectedDevice.name = this.editFormValues.name;
    this.selectedDevice.zone = this.editFormValues.zone;
    this.selectedDevice.latitude = Number(this.editFormValues.latitude);
    this.selectedDevice.longitude = Number(this.editFormValues.longitude);
    this.selectedDevice.status = this.editFormValues.status;
    this.selectedDevice.value = this.editFormValues.value;
    this.selectedDevice.lastUpdated = 'Modificado ahora';

    this.mapCenterLat = this.selectedDevice.latitude;
    this.mapCenterLng = this.selectedDevice.longitude;

    localStorage.setItem('geodispatch_orders', JSON.stringify(this.devices));

    this.autoFitBounds = false;
    this.buildMapMarkers();
    this.isEditing = false;
    this.filterDevices();
  }

  toggleValve(order: OrderItem): void {
    order.status = order.status === 'En Camino' ? 'Entregado' : 'En Camino';
    order.lastUpdated = 'Modificado ahora';
    this.buildMapMarkers();
  }

  getDeviceIcon(order: OrderItem): string {
    return order.deviceType === 'Moto' ? 'bike' : 'car';
  }

  getDeviceIconClass(order: OrderItem): string {
    if (order.status === 'Cancelado') {
      return 'bg-red-50 text-red-500 dark:bg-red-950/20 dark:text-red-400';
    }
    switch (order.status) {
      case 'Pendiente':
        return 'bg-amber-50 text-amber-500 dark:bg-amber-950/20 dark:text-amber-400';
      case 'En Camino':
        return 'bg-blue-50 text-blue-500 dark:bg-blue-950/20 dark:text-blue-400';
      case 'Entregado':
        return 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20 dark:text-emerald-400';
      default:
        return 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'En Camino':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400';
      case 'Entregado':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400';
      case 'Pendiente':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400';
      case 'Cancelado':
        return 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-zinc-400';
    }
  }
}
