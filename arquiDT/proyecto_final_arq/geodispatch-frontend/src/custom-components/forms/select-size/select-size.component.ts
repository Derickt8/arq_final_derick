import { Component, Input, Output, EventEmitter, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-select-size',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './select-size.component.html',
  styleUrl: './select-size.component.scss'
})
export class SelectSizeComponent {
  @Input() options: number[] = [5, 10, 20];
  @Input() selectedOption: number = 5;
  @Output() optionChanged = new EventEmitter<number>();

  isOpen = false;

  constructor(private elementRef: ElementRef) {}

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  select(option: number): void {
    this.selectedOption = option;
    this.optionChanged.emit(option);
    this.isOpen = false;
  }

  // Close the dropdown when clicking outside of the component
  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }
}
