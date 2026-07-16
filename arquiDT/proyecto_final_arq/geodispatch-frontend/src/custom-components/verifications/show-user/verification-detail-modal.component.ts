import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-show-user',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    TranslocoPipe
  ],
  templateUrl: './verification-detail-modal.component.html',
  styleUrl: './verification-detail-modal.component.scss'
})
export class VerificationDetailModalComponent implements OnInit {
  activeTab: 'cedula' | 'fotografia' = 'cedula';
  
  constructor(
    public dialogRef: MatDialogRef<VerificationDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    // Si no viene fecha, asignar una por defecto
    if (this.data && !this.data.fechaSolicitud) {
      this.data.fechaSolicitud = this.data.fecha || '20/05/2024 10:30';
    }
  }

  translateStatus(status: string): string {
    switch (status) {
      case 'Pendiente': return this.translocoService.translate('user_verification.statusPending');
      case 'Aprobada': return this.translocoService.translate('user_verification.statusApproved');
      case 'Rechazada': return this.translocoService.translate('user_verification.statusRejected');
      case 'Sin Verificar': return this.translocoService.translate('user_verification.statusUnverified');
      default: return status;
    }
  }

  setTab(tab: 'cedula' | 'fotografia'): void {
    this.activeTab = tab;
  }

  onAction(actionType: 'aprobar' | 'rechazar' | 'solicitar'): void {
    this.dialogRef.close(actionType);
  }

  close(): void {
    this.dialogRef.close();
  }
}
