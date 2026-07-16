import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-show-promo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './show-promo.component.html',
  styleUrl: './show-promo.component.scss'
})
export class ShowPromoComponent {
  @Input() badgeText: string = 'OFERTA CORPORATIVA';
  @Input() promoLabel: string = 'Solo por tiempo limitado';
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() priceLabel: string = 'PRECIO ANUAL';
  @Input() price: string = '';
  @Input() savingsText: string = '';
  @Input() buttonText: string = 'Activar Ahora';

  @Output() activate = new EventEmitter<void>();

  onActivate(): void {
    this.activate.emit();
  }
}
