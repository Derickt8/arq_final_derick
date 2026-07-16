import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-display-plan',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './display-plan.component.html',
  styleUrl: './display-plan.component.scss'
})
export class DisplayPlanComponent {
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() costLabel: string = 'COSTO MENSUAL';
  @Input() price: string = '';
  @Input() badgeText: string = 'Básico'; // 'Premium' | 'Básico'
  @Input() svgIcon: string = 'box';
  @Input() iconClass: string = 'text-blue-500';
  @Input() iconBgClass: string = 'bg-blue-50 dark:bg-blue-950/20';

  @Output() action = new EventEmitter<void>();

  onAction(): void {
    this.action.emit();
  }
}
