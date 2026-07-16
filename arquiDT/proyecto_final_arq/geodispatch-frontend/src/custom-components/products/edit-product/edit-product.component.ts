import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-edit-product',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule
  ],
  templateUrl: './edit-product.component.html',
  styleUrl: './edit-product.component.scss'
})
export class EditProductComponent implements OnInit {
  form!: FormGroup;
  stockCount = 0;
  stockLevel = 0;
  stockStatus: 'Óptimo' | 'Crítico' | 'Bajo' | 'Excedente' = 'Óptimo';
  imageUrl: string | null = null;
  selectedFile: File | null = null;
  isDragging = false;

  constructor(
    public dialogRef: MatDialogRef<EditProductComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const p = this.data;
    this.stockCount = p?.stockCount || 0;
    this.imageUrl = p?.imageUrl || null;
    this.recalculateStock(this.stockCount);

    this.form = new FormGroup({
      name: new FormControl(p?.name || '', Validators.required),
      price: new FormControl(p?.price || 0, [Validators.required, Validators.min(0)]),
      stockCount: new FormControl(this.stockCount, [Validators.required, Validators.min(0)])
    });

    // Escuchar cambios reactivos en las unidades para actualizar la barra y el estado en tiempo real
    this.form.get('stockCount')?.valueChanges.subscribe(val => {
      this.recalculateStock(val);
    });
  }

  recalculateStock(count: any): void {
    const numCount = Math.max(0, parseInt(count, 10) || 0);
    this.stockCount = numCount;
    
    // Cálculo del nivel porcentual basado en un máximo de 250 unidades
    this.stockLevel = Math.min(100, Math.max(5, Math.round((numCount / 250) * 100)));
    
    // Asignación de estados según las unidades especificadas
    if (numCount < 15) {
      this.stockStatus = 'Crítico';
    } else if (numCount < 50) {
      this.stockStatus = 'Bajo';
    } else if (numCount > 190) {
      this.stockStatus = 'Excedente';
    } else {
      this.stockStatus = 'Óptimo';
    }
  }

  // Sincronizar el slider con el form control
  onSliderChange(event: any): void {
    const val = parseInt(event.target.value, 10);
    this.form.patchValue({ stockCount: val });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close({
      name: this.form.value.name.trim(),
      price: parseFloat(this.form.value.price),
      stockCount: this.stockCount,
      stockLevel: this.stockLevel,
      stockStatus: this.stockStatus,
      file: this.selectedFile
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File): void {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, seleccione únicamente archivos de imagen.');
      return;
    }
    this.selectedFile = file;
    this.imageUrl = URL.createObjectURL(file);
  }

  removeImage(): void {
    this.imageUrl = null;
    this.selectedFile = null;
  }
}
