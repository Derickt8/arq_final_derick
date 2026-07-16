import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { NgIf, NgForOf } from '@angular/common';


@Component({
    selector: 'app-custom-select',
    templateUrl: './custom-select.component.html',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatSelectModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatOptionModule,
        NgIf,
        NgForOf,
    ],
})
export class CustomSelectComponent implements OnInit {
    @Input() formGroup!: FormGroup;
    @Input() control: any;
    @Input() label: string = '';
    @Input() icon!: string;
    @Input() placeholder!: string;
    
    private _options: any[] = [];
    @Input() 
    set options(val: any[]) {
        this._options = val;
        this.filteredOptions = [...val];
    }
    get options(): any[] {
        return this._options;
    }

    @Input() optionLabel!: string;
    @Input() class!: string;

    @Output() selectionChange = new EventEmitter<any>();
    @Output() searchChange = new EventEmitter<string>();

    filteredOptions: any[] = [];

    ngOnInit() {
        this.filteredOptions = [...this.options];
    }

    onSearch(event: any) {
        const value = event.target.value;

        this.searchChange.emit(value);

        if (!value) {
            this.filteredOptions = [...this.options];
            return;
        }

        const search = value.toLowerCase();
        this.filteredOptions = this.options.filter((opt) =>
            this.optionLabel
                ? opt[this.optionLabel]
                      .toString()
                      .toLowerCase()
                      .includes(search)
                : opt.toString().toLowerCase().includes(search)
        );
    }

    onSelectionChange(event: any) {
        this.selectionChange.emit(event.value);
    }
}
