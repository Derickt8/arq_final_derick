import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-assign-service',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule
  ],
  templateUrl: './assign-service.component.html',
  styleUrl: './assign-service.component.scss'
})
export class AssignServiceComponent implements OnInit {
  form!: FormGroup;
  basePrice = 0;
  isYearly = false;
  totalCost = 0;
  selectedDurationLabel = '3 meses';

  clients = [
    'Juan Pérez (Cliente)',
    'María Rodríguez (Cliente)',
    'Carlos González (Cliente)',
    'Hacienda El Rosal (Premium)',
    'Distribuidora Agrícola S.A.'
  ];

  durations = [
    { value: '1_month', label: '1 Mes' },
    { value: '3_months', label: '3 Meses' },
    { value: '6_months', label: '6 Meses' },
    { value: '1_year', label: '1 Año' }
  ];

  constructor(
    public dialogRef: MatDialogRef<AssignServiceComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    const plan = this.data;
    
    // Extraer el precio base numérico de la cadena (ej. "149.00 / mes" -> 149.00)
    const priceStr = plan?.price || '0';
    const match = priceStr.match(/[\d.]+/);
    this.basePrice = match ? parseFloat(match[0]) : 0;
    
    // Determinar si el cobro original es anual o mensual
    this.isYearly = priceStr.toLowerCase().includes('año') || priceStr.toLowerCase().includes('year') || priceStr.toLowerCase().includes('anual');

    this.form = new FormGroup({
      client: new FormControl(this.clients[0], Validators.required),
      duration: new FormControl('3_months', Validators.required)
    });

    this.calculateTotal();

    // Escuchar cambios de duración para recalcular el costo en tiempo real
    this.form.get('duration')?.valueChanges.subscribe(val => {
      this.calculateTotal();
    });
  }

  calculateTotal(): void {
    const duration = this.form.get('duration')?.value || '3_months';
    const durationObj = this.durations.find(d => d.value === duration);
    this.selectedDurationLabel = durationObj ? durationObj.label : '3 meses';

    let factor = 3; // default 3 meses
    if (duration === '1_month') {
      factor = 1;
    } else if (duration === '3_months') {
      factor = 3;
    } else if (duration === '6_months') {
      factor = 6;
    } else if (duration === '1_year') {
      factor = 12;
    }

    if (this.isYearly) {
      // Si el plan es anual (ej. $899.00/año)
      if (duration === '1_year') {
        this.totalCost = this.basePrice;
      } else {
        // Fraccionar el costo mensual
        this.totalCost = parseFloat(((this.basePrice / 12) * factor).toFixed(2));
      }
    } else {
      // Si el plan es mensual (ej. $149.00/mes)
      this.totalCost = parseFloat((this.basePrice * factor).toFixed(2));
    }
  }

  selectDuration(val: string): void {
    this.form.patchValue({ duration: val });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.dialogRef.close({
      client: value.client,
      duration: value.duration,
      durationLabel: this.selectedDurationLabel,
      totalCost: this.totalCost
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
