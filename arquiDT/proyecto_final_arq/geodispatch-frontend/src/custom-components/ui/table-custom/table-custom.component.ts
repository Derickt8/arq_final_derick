import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  Input,
  ViewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-table-custom',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatButtonToggleModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTable,
    CommonModule,
  ],
  templateUrl: './table-custom.component.html',
  styleUrl: './table-custom.component.scss'
})
export class TableCustomComponent implements AfterViewInit {
  @ViewChild('tableCustom', {read: MatSort}) customTableMatSort!: MatSort;
  @Input() dataSource = new MatTableDataSource<any>();
  @Input() displayedColumns: string[] = [];
  @Input() columnDefs: any[] = [];
  @Input() actions: {
    label: string;
    icon: string;
    action: (row: any) => void;
    class: string;
    svgIcon: string;
  }[] = [];
  ngAfterViewInit(): void
  {
    this.dataSource.sort = this.customTableMatSort;
    this.dataSource.sortingDataAccessor = (item: any, property: string) => {
      const value = this.getNestedPropertyCustom(item, property);
      if (typeof value === 'string') {
        return value.toLowerCase();
      }
      return value;
    };
  }
  getNestedPropertyCustom(element: any, field: string): any {
    return field.split('.').reduce((acc, part) => acc && acc[part], element);
  }
  trackByFn(index: number, item: any): any
  {
    return item.id || index;
  }
}