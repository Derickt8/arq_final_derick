import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-select-category',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './select-category.component.html',
  styleUrl: './select-category.component.scss'
})
export class SelectCategoryComponent {
  @Input() categories: string[] = [];
  @Input() selectedCategory: string = '';
  @Output() selectCategory = new EventEmitter<string>();

  onSelect(category: string): void {
    this.selectCategory.emit(category);
  }
}
