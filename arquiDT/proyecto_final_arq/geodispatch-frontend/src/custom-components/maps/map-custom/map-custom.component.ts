import { Component, OnInit, OnDestroy, AfterViewInit, Input, Output, EventEmitter, Inject, PLATFORM_ID, NgZone, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import type * as L from 'leaflet';

export interface CustomMapMarker {
  id?: any;
  latitude: number;
  longitude: number;
  isPrimary?: boolean;
  title?: string;
  subtitle?: string;
}

@Component({
  selector: 'app-map-custom',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './map-custom.component.html',
  styleUrl: './map-custom.component.scss'
})
export class MapCustomComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input() latitude = -0.1807;
  @Input() longitude = -78.4678;
  @Input() zoom = 14;
  @Input() draggableMarker = false;
  @Input() allowClickToMoveMarker = false;
  @Input() markers: CustomMapMarker[] = [];
  @Input() fitBoundsOnMarkers = false;
  @Input() mapHeight = '300px';

  @Output() coordinatesChange = new EventEmitter<{ lat: number; lng: number }>();
  @Output() markerClicked = new EventEmitter<CustomMapMarker>();

  mapId = 'map-' + Math.floor(Math.random() * 1000000);
  
  private map!: any;
  private primaryMarker!: any;
  private markerGroup!: any;
  private leafletModule!: any;

  // Custom icons (using SVG for high visual fidelity and asset independence)
  private primaryIcon!: any;
  private secondaryIcon!: any;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private zone: NgZone
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      import('leaflet').then((LModule) => {
        this.leafletModule = LModule;

        const container = document.getElementById(this.mapId);
        if (!container) return;

        // Red pin for primary
        this.primaryIcon = this.leafletModule.icon({
          iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 38" width="32" height="38"><path d="M16 0C7.16 0 0 7.16 0 16C0 26.25 16 38 16 38C16 38 32 26.25 32 16C32 7.16 24.84 0 16 0Z" fill="%23ef4444"/><circle cx="16" cy="14" r="5" fill="white"/></svg>',
          iconSize: [32, 38],
          iconAnchor: [16, 38]
        });

        // Blue pin for secondary
        this.secondaryIcon = this.leafletModule.icon({
          iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 38" width="32" height="38"><path d="M16 0C7.16 0 0 7.16 0 16C0 26.25 16 38 16 38C16 38 32 26.25 32 16C32 7.16 24.84 0 16 0Z" fill="%233b82f6"/><circle cx="16" cy="14" r="5" fill="white"/></svg>',
          iconSize: [26, 31],
          iconAnchor: [13, 31]
        });

        this.initMap();
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map || !this.leafletModule) return;

    if (changes['latitude'] || changes['longitude'] || changes['zoom']) {
      this.map.setView([this.latitude, this.longitude], this.zoom);
      this.updatePrimaryMarker();
    }

    if (changes['markers']) {
      this.renderMarkers();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    this.map = this.leafletModule.map(this.mapId, {
      zoomControl: true,
      attributionControl: false
    }).setView([this.latitude, this.longitude], this.zoom);

    this.leafletModule.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map);
    this.markerGroup = this.leafletModule.layerGroup().addTo(this.map);

    this.renderMarkers();

    // Map click listener
    if (this.allowClickToMoveMarker) {
      this.map.on('click', (event: any) => {
        this.zone.run(() => {
          const { lat, lng } = event.latlng;
          this.latitude = lat;
          this.longitude = lng;
          this.updatePrimaryMarker();
          this.coordinatesChange.emit({ lat, lng });
        });
      });
    }

    // Force redraw layout
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 150);
  }

  private updatePrimaryMarker(): void {
    if (!this.map || !this.leafletModule) return;

    if (this.primaryMarker) {
      this.primaryMarker.setLatLng([this.latitude, this.longitude]);
    } else if (!this.markers || this.markers.length === 0) {
      this.primaryMarker = this.leafletModule.marker([this.latitude, this.longitude], {
        icon: this.primaryIcon,
        draggable: this.draggableMarker
      }).addTo(this.map);

      if (this.draggableMarker) {
        this.primaryMarker.on('dragend', (event: any) => {
          this.zone.run(() => {
            const pos = event.target.getLatLng();
            this.latitude = pos.lat;
            this.longitude = pos.lng;
            this.coordinatesChange.emit({ lat: pos.lat, lng: pos.lng });
          });
        });
      }
    }
  }

  private renderMarkers(): void {
    if (!this.map || !this.leafletModule || !this.markerGroup) return;

    this.markerGroup.clearLayers();
    this.primaryMarker = null;

    if (!this.markers || this.markers.length === 0) {
      this.updatePrimaryMarker();
      return;
    }

    const markersGroup: any[] = [];
    const coordKeysCount = new Map<string, number>();

    this.markers.forEach((m) => {
      const isPrimary = m.isPrimary ?? false;
      const markerIcon = isPrimary ? this.primaryIcon : this.secondaryIcon;

      let lat = m.latitude;
      let lng = m.longitude;

      // Group and disperse identical coordinates to avoid visual overlap
      const coordKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;
      const count = coordKeysCount.get(coordKey) || 0;
      coordKeysCount.set(coordKey, count + 1);

      if (count > 0) {
        const angle = count * 0.75;
        const radius = 0.00015 * Math.sqrt(count); // approx 15-20 meters
        lat += radius * Math.sin(angle);
        lng += radius * Math.cos(angle);
      }

      const markerOptions: any = {
        icon: markerIcon,
        draggable: isPrimary && this.draggableMarker
      };

      const marker = this.leafletModule.marker([lat, lng], markerOptions).addTo(this.markerGroup);

      if (m.title || m.subtitle) {
        marker.bindPopup(`<b>${m.title || ''}</b>${m.subtitle ? '<br>' + m.subtitle : ''}`);
      }

      if (isPrimary) {
        this.primaryMarker = marker;
        marker.setZIndexOffset(1000); // Elevate active marker visually

        if (this.draggableMarker) {
          marker.on('dragend', (event: any) => {
            this.zone.run(() => {
              const pos = event.target.getLatLng();
              this.latitude = pos.lat;
              this.longitude = pos.lng;
              this.coordinatesChange.emit({ lat: pos.lat, lng: pos.lng });
            });
          });
        }
      }

      marker.on('click', () => {
        this.zone.run(() => {
          this.markerClicked.emit(m);
        });
      });

      markersGroup.push(marker);
    });

    // Auto-fit map zoom bounds if there are multiple markers
    if (this.fitBoundsOnMarkers && markersGroup.length > 1) {
      const group = this.leafletModule.featureGroup(markersGroup);
      this.map.fitBounds(group.getBounds().pad(0.2), { maxZoom: 15 });
    }
  }

  invalidateSize(): void {
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 100);
  }
}
