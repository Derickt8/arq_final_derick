import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

export interface MovementData {
  id?: string;
  fecha: string;
  descripcion: string;
  categoria: string;
  tipo: 'ingreso' | 'egreso';
  monto: number;
  estado: 'completado' | 'pendiente';
}

@Component({
  selector: 'app-movement-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatIconModule],
  templateUrl: './movement-form.component.html',
  styleUrl: './movement-form.component.scss'
})
export class MovementFormComponent {
  
  // Typed Form definition
  form = new FormGroup({
    fecha: new FormControl<string>(this.getTodayDateString(), { nonNullable: true, validators: [Validators.required] }),
    descripcion: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    categoria: new FormControl<string>('Ventas Directas', { nonNullable: true, validators: [Validators.required] }),
    tipo: new FormControl<'ingreso' | 'egreso'>('ingreso', { nonNullable: true, validators: [Validators.required] }),
    monto: new FormControl<number>(0, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    estado: new FormControl<'completado' | 'pendiente'>('completado', { nonNullable: true, validators: [Validators.required] })
  });

  categories: string[] = [
    'Ventas Directas',
    'Inventario',
    'Gastos Fijos',
    'Devoluciones',
    'Servicios',
    'Mano de Obra',
    'Infraestructura'
  ];

  constructor(
    public dialogRef: MatDialogRef<MovementFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MovementData | null
  ) {
    if (this.data) {
      this.form.patchValue({
        fecha: this.data.fecha,
        descripcion: this.data.descripcion,
        categoria: this.data.categoria,
        tipo: this.data.tipo,
        monto: this.data.monto,
        estado: this.data.estado
      });
    }
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formValue = this.form.getRawValue();
      this.dialogRef.close(formValue);
    } else {
      this.form.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }

  private getTodayDateString(): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}
