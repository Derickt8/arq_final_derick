import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface Task {
  id: string;
  title: string;
  type: 'inspeccion' | 'instalacion';
  client: string;
  location: string;
  startTime?: string;
  endTime?: string;
  duration: number;
  status: 'asignado' | 'en_progreso' | 'completada';
  technicianId?: string;
  itemsUsed?: { id: string; name: string; quantity: number; unit: string }[];
  checklist?: { label: string; checked: boolean }[];
  signature?: string;
}

@Component({
  selector: 'app-task-detail-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './task-detail-drawer.component.html',
  styleUrl: './task-detail-drawer.component.scss'
})
export class TaskDetailDrawerComponent implements OnChanges {
  @Input() task: Task | null = null;
  @Input() isOpen = false;

  @Output() close = new EventEmitter<void>();
  @Output() taskCompleted = new EventEmitter<Task>();

  // Mock Products Catalog for Installations
  productsCatalog = [
    { id: '1', name: 'Aspersor Rotativo Pro', unit: 'unidad' },
    { id: '2', name: 'Sensor Humedad Suelo S20', unit: 'unidad' },
    { id: '3', name: 'Tubería Polietileno 32mm', unit: 'metros' },
    { id: '4', name: 'Válvula Solenoide 24VAC', unit: 'unidad' },
    { id: '5', name: 'Cinta de Goteo 16mm', unit: 'metros' }
  ];

  selectedCatalogItem = '';
  selectedItemQuantity = 1;

  // Mock Photo uploads
  uploadedPhotos: string[] = [];
  selectedFiles: File[] = [];

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task'] && this.task) {
      // Clear local states on task change
      this.uploadedPhotos = [];
      this.selectedFiles = [];
      this.selectedCatalogItem = this.productsCatalog[0].id;
      this.selectedItemQuantity = 1;

      // Initialize default structures if not present
      if (this.task.type === 'inspeccion' && !this.task.checklist) {
        this.task.checklist = [
          { label: 'Verificación visual de fugas en uniones de válvulas', checked: false },
          { label: 'Limpieza de filtros de arena y tamiz', checked: false },
          { label: 'Calibración y lectura del sensor de humedad de suelo', checked: false },
          { label: 'Prueba de presión hidráulica del caudal general', checked: false }
        ];
      }
      if (this.task.type === 'instalacion' && !this.task.itemsUsed) {
        this.task.itemsUsed = [];
      }
    }
  }



  // Photo uploads simulation
  onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      for (let i = 0; i < input.files.length; i++) {
        const file = input.files[i];
        this.selectedFiles.push(file);

        // Preview
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.uploadedPhotos.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  removePhoto(index: number) {
    this.uploadedPhotos.splice(index, 1);
    this.selectedFiles.splice(index, 1);
  }

  // Inventory Management
  addItemUsed() {
    if (!this.task || !this.task.itemsUsed) return;
    
    const catalogItem = this.productsCatalog.find(p => p.id === this.selectedCatalogItem);
    if (!catalogItem) return;

    // Check if already exists, then add quantity
    const existing = this.task.itemsUsed.find(i => i.id === catalogItem.id);
    if (existing) {
      existing.quantity += this.selectedItemQuantity;
    } else {
      this.task.itemsUsed.push({
        id: catalogItem.id,
        name: catalogItem.name,
        quantity: this.selectedItemQuantity,
        unit: catalogItem.unit
      });
    }

    this.selectedItemQuantity = 1;
  }

  removeItemUsed(index: number) {
    if (this.task && this.task.itemsUsed) {
      this.task.itemsUsed.splice(index, 1);
    }
  }

  // Close and Save Action Handlers
  onClose() {
    this.close.emit();
  }

  completeTask() {
    if (!this.task) return;

    // Validation for Inspections
    if (this.task.type === 'inspeccion') {
      const allChecked = this.task.checklist?.every(item => item.checked);
      if (!allChecked) {
        alert('Por favor, completa todas las tareas del checklist de inspección.');
        return;
      }
      if (this.uploadedPhotos.length === 0) {
        alert('Por favor, sube al menos una fotografía de estado (Antes/Después).');
        return;
      }
    }

    // Validation for Installations
    if (this.task.type === 'instalacion') {
      if (!this.task.itemsUsed || this.task.itemsUsed.length === 0) {
        alert('Por favor, registra al menos un producto del inventario.');
        return;
      }
    }

    this.task.status = 'completada';
    this.taskCompleted.emit(this.task);
    this.close.emit();
  }
}
