import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-card-custom',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './card-custom.component.html',
  styleUrl: './card-custom.component.scss'
})
export class CardCustomComponent {
  @Input() title: string = '';
  @Input() value: string | number = '';
  @Input() subtext: string = '';
  @Input() svgIcon: string = '';
  @Input() iconClass: string = 'text-gray-500';
  @Input() iconBgClass: string = 'bg-gray-50 dark:bg-zinc-800/40';
  @Input() variant: 'default' | 'right-icon' = 'default';
  @Input() subtextClass: string = '';
}
