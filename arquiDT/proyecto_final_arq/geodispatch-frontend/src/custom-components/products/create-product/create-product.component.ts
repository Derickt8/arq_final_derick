import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-create-product',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule
  ],
  templateUrl: './create-product.component.html',
  styleUrl: './create-product.component.scss'
})
export class CreateProductComponent implements OnInit {
  form!: FormGroup;
  stockCount = 50;
  stockLevel = 20;
  stockStatus: 'Óptimo' | 'Crítico' | 'Bajo' | 'Excedente' = 'Óptimo';
  categories = ['Mangueras', 'Válvulas', 'Aspersores', 'Electrónica'];
  imageUrl: string | null = null;
  selectedFile: File | null = null;
  isDragging = false;

  constructor(
      public dialogRef: MatDialogRef<CreateProductComponent>
  ) {}

  ngOnInit(): void {
    this.recalculateStock(this.stockCount);

    this.form = new FormGroup({
      name:       new FormControl('', Validators.required),
      category:   new FormControl('Mangueras', Validators.required),
      description: new FormControl(''),
      price:      new FormControl(29.99, [Validators.required, Validators.min(0)]),
      stockCount: new FormControl(this.stockCount, [Validators.required, Validators.min(0)])
    });

    this.form.get('stockCount')?.valueChanges.subscribe(val => {
      this.recalculateStock(val);
    });
  }

  recalculateStock(count: any): void {
    const numCount = Math.max(0, parseInt(count, 10) || 0);
    this.stockCount = numCount;
    this.stockLevel = Math.min(100, Math.max(5, Math.round((numCount / 250) * 100)));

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

  onSliderChange(event: any): void {
    const val = parseInt(event.target.value, 10);
    this.form.patchValue({ stockCount: val });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    this.dialogRef.close({
      name: value.name.trim(),
      category: value.category,
      description: value.description.trim() || 'Nuevo producto registrado en catálogo',
      price: parseFloat(value.price),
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