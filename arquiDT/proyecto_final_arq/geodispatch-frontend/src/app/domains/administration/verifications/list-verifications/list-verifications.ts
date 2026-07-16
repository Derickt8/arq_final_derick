import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { combineLatest } from 'rxjs';
import { startWith } from 'rxjs/operators';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

// Importando componentes reciclados usando el alias @/
import { TableCustomComponent } from '@/custom-components/ui/table-custom/table-custom.component';
import { SearchCustomComponent } from '@/custom-components/forms/search-custom/search-custom.component';
import { CustomSelectComponent } from '@/custom-components/forms/custom-select/custom-select.component';
import { PaginatorComponent } from '@/custom-components/ui/paginator-custom/paginator.component';
import { VerificationDetailModalComponent } from '@/custom-components/verifications/show-user/verification-detail-modal.component';
import { CardCustomComponent } from '@/custom-components/ui/card-custom/card-custom.component';
  
@Component({
  selector: 'app-list-verifications',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    TableCustomComponent,
    SearchCustomComponent,
    CustomSelectComponent,
    PaginatorComponent,
    MatDialogModule,
    CardCustomComponent,
    TranslocoPipe
  ],
  templateUrl: './list-verifications.html',
  styleUrl: './list-verifications.css',
})
export class ListVerifications implements OnInit {
  stats: any[] = [];

  updateStats(): void {
    const pendientes = this.allVerifications.filter(v => v.estado === 'Pendiente').length;
    const aprobadas = this.allVerifications.filter(v => v.estado === 'Aprobada').length;
    const rechazadas = this.allVerifications.filter(v => v.estado === 'Rechazada').length;
    const sinVerificar = this.allVerifications.filter(v => v.estado === 'Sin Verificar').length;

    this.stats = [
      {
        title: this.translocoService.translate('user_verification.summary_cards.pending.label'),
        value: pendientes.toString(),
        subtext: this.translocoService.translate('user_verification.summary_cards.pending.subtitle'),
        svgIcon: 'clipboard-list',
        iconClass: 'text-orange-500',
        iconBgClass: 'bg-orange-50 dark:bg-orange-950/30'
      },
      {
        title: this.translocoService.translate('user_verification.summary_cards.approved.label'),
        value: aprobadas.toString(),
        subtext: this.translocoService.translate('user_verification.summary_cards.approved.subtitle'),
        svgIcon: 'circle-check',
        iconClass: 'text-green-500',
        iconBgClass: 'bg-green-50 dark:bg-green-950/30'
      },
      {
        title: this.translocoService.translate('user_verification.summary_cards.rejected.label'),
        value: rechazadas.toString(),
        subtext: this.translocoService.translate('user_verification.summary_cards.rejected.subtitle'),
        svgIcon: 'circle-x',
        iconClass: 'text-red-500',
        iconBgClass: 'bg-red-50 dark:bg-red-950/30'
      },
      {
        title: this.translocoService.translate('user_verification.summary_cards.unverified_users.label'),
        value: sinVerificar.toString(),
        subtext: this.translocoService.translate('user_verification.summary_cards.unverified_users.subtitle'),
        svgIcon: 'shield',
        iconClass: 'text-yellow-500',
        iconBgClass: 'bg-yellow-50 dark:bg-yellow-950/30'
      }
    ];
  }

  // Controles reactivos de filtros y búsqueda
  filterForm = new FormGroup({
    estado: new FormControl('Todas'), // 'Todas' por defecto para ver la lista completa inicial
    fecha: new FormControl('Todas'),
  });
  searchControl = new FormControl('');

  // Opciones de filtros (Se añade 'Sin Verificar')
  estadosOptions = ['Todas', 'Pendiente', 'Aprobada', 'Rechazada', 'Sin Verificar'];
  fechasOptions = ['Todas', 'Este mes', 'Hoy'];

  // Paginación
  totalRecords = 0;
  pageSize = 5;
  pageIndex = 1;

  // Base de datos completa en memoria para realizar el filtro local
  allVerifications: any[] = [];
  
  // Datos expuestos a la tabla
  dataSource = new MatTableDataSource<any>([]);
  filteredData: any[] = [];
  displayedColumns: string[] = ['usuario', 'cedula', 'fecha', 'estado', 'actions'];
  columnDefs: any[] = [
    {
      field: 'usuario',
      header: 'USUARIO',
      cellRenderer: (row: any) => ({
        text: row.nombre,
        class: 'font-semibold block text-gray-800 dark:text-gray-200',
        ngClass: '',
        svgIcon: 'user',
        iconClass: 'w-9 h-9 rounded-full border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-400 dark:text-gray-500 p-1.5'
      }),
    },
    { field: 'cedula', header: 'CÉDULA' },
    { field: 'fecha', header: 'FECHA' },
    {
      field: 'estado',
      header: 'ESTADO',
      cellRenderer: (row: any) => {
        let cssClass = 'px-3 py-1 rounded-full text-xs font-semibold ';
        const trans = this.translateStatus(row.estado);
        if (row.estado === 'Pendiente') cssClass += 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300';
        else if (row.estado === 'Aprobada') cssClass += 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300';
        else if (row.estado === 'Sin Verificar') cssClass += 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300';
        else cssClass += 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300';

        return { text: trans, class: cssClass };
      },
    },
  ];

  allLabel = 'Todas';

  translateStatus(status: string): string {
    switch (status) {
      case 'Pendiente': return this.translocoService.translate('user_verification.statusPending');
      case 'Aprobada': return this.translocoService.translate('user_verification.statusApproved');
      case 'Rechazada': return this.translocoService.translate('user_verification.statusRejected');
      case 'Sin Verificar': return this.translocoService.translate('user_verification.statusUnverified');
      default: return status;
    }
  }

  translateFecha(fecha: string): string {
    const isEn = this.translocoService.translate('user_verification.filters.dropdowns.status.value') === 'All';
    if (fecha === 'Todas') return isEn ? 'All' : 'Todas';
    if (fecha === 'Este mes') return isEn ? 'This month' : 'Este mes';
    if (fecha === 'Hoy') return isEn ? 'Today' : 'Hoy';
    return fecha;
  }

  updateTranslations(): void {
    this.allLabel = this.translocoService.translate('user_verification.filters.dropdowns.status.value') || 'Todas';
    const all = this.allLabel;
    this.estadosOptions = [
      all,
      this.translocoService.translate('user_verification.statusPending'),
      this.translocoService.translate('user_verification.statusApproved'),
      this.translocoService.translate('user_verification.statusRejected'),
      this.translocoService.translate('user_verification.statusUnverified')
    ];
    this.fechasOptions = [
      all,
      this.translateFecha('Este mes'),
      this.translateFecha('Hoy')
    ];
    this.updateStats();

    this.columnDefs = [
      {
        field: 'usuario',
        header: 'USUARIO',
        cellRenderer: (row: any) => ({
          text: row.nombre,
          class: 'font-semibold block text-gray-800 dark:text-gray-200',
          ngClass: '',
          svgIcon: 'user',
          iconClass: 'w-9 h-9 rounded-full border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-400 dark:text-gray-500 p-1.5'
        }),
      },
      { 
        field: 'cedula', 
        header: 'CÉDULA' 
      },
      { 
        field: 'fecha', 
        header: 'FECHA' 
      },
      {
        field: 'estado',
        header: 'ESTADO',
        cellRenderer: (row: any) => {
          let cssClass = 'px-3 py-1 rounded-full text-xs font-semibold ';
          const trans = this.translateStatus(row.estado);
          if (row.estado === 'Pendiente') cssClass += 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300';
          else if (row.estado === 'Aprobada') cssClass += 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300';
          else if (row.estado === 'Sin Verificar') cssClass += 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300';
          else cssClass += 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300';

          return { text: trans, class: cssClass };
        },
      },
    ];
  }

  constructor(
    private dialog: MatDialog,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.loadData();

    // Suscribirse a cambios de idioma
    this.translocoService.selectTranslation().subscribe(() => {
      const oldEstado = this.filterForm.value.estado;
      const oldFecha = this.filterForm.value.fecha;
      this.updateTranslations();

      const allVal = this.allLabel;
      const pendingVal = this.translocoService.translate('user_verification.statusPending');
      const approvedVal = this.translocoService.translate('user_verification.statusApproved');
      const rejectedVal = this.translocoService.translate('user_verification.statusRejected');
      const unverifiedVal = this.translocoService.translate('user_verification.statusUnverified');

      let newEstado = allVal;
      if (oldEstado) {
        if (oldEstado === 'Pendiente' || oldEstado === 'Pending' || oldEstado === pendingVal) newEstado = pendingVal;
        else if (oldEstado === 'Aprobada' || oldEstado === 'Approved' || oldEstado === approvedVal) newEstado = approvedVal;
        else if (oldEstado === 'Rechazada' || oldEstado === 'Rejected' || oldEstado === rejectedVal) newEstado = rejectedVal;
        else if (oldEstado === 'Sin Verificar' || oldEstado === 'Unverified' || oldEstado === unverifiedVal) newEstado = unverifiedVal;
      }

      let newFecha = allVal;
      if (oldFecha) {
        if (oldFecha === 'Este mes' || oldFecha === 'This month' || oldFecha === this.translateFecha('Este mes')) newFecha = this.translateFecha('Este mes');
        else if (oldFecha === 'Hoy' || oldFecha === 'Today' || oldFecha === this.translateFecha('Hoy')) newFecha = this.translateFecha('Hoy');
      }

      this.filterForm.patchValue({ estado: newEstado, fecha: newFecha }, { emitEvent: false });
      this.applyFilters(this.searchControl.value || '', newEstado, newFecha);
    });

    // Suscripción reactiva a todos los filtros en tiempo real
    combineLatest([
      this.searchControl.valueChanges.pipe(startWith('')),
      this.filterForm.valueChanges.pipe(startWith(this.filterForm.value))
    ]).subscribe(([searchText, filterValues]) => {
      this.applyFilters(
        searchText || '',
        filterValues.estado || 'Todas',
        filterValues.fecha || 'Todas'
      );
    });
  }

  getTodayString(): string {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0'); // Enero es 0
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  loadData() {
    const todayStr = this.getTodayString();

    const rawData = [
      {
        id: 1,
        nombre: 'Juan Pérez',
        email: 'juan.perez@mail.com',
        cedula: '12345678',
        fecha: '20/05/2024 10:30',
        estado: 'Pendiente',
      },
      {
        id: 2,
        nombre: 'María López',
        email: 'maria.lopez@mail.com',
        cedula: '87654321',
        fecha: '20/05/2024 09:15',
        estado: 'Pendiente',
      },
      {
        id: 3,
        nombre: 'Carlos Gómez',
        email: 'carlos.gomez@mail.com',
        cedula: '11223344',
        fecha: '19/05/2024 16:45',
        estado: 'Pendiente',
      },
      {
        id: 4,
        nombre: 'Ana Rodríguez',
        email: 'ana.rodriguez@mail.com',
        cedula: '44332211',
        fecha: '19/05/2024 14:20',
        estado: 'Pendiente',
      },
      {
        id: 5,
        nombre: 'Luis Martínez',
        email: 'luis.martinez@mail.com',
        cedula: '55667788',
        fecha: '18/05/2024 11:05',
        estado: 'Aprobada',
      },
      {
        id: 6,
        nombre: 'Paula Torres',
        email: 'paula.torres@mail.com',
        cedula: '33445566',
        fecha: '18/05/2024 08:30',
        estado: 'Rechazada',
      },
      {
        id: 7,
        nombre: 'Sofía Castro',
        email: 'sofia.castro@mail.com',
        cedula: '99887766',
        fecha: `${todayStr} 11:15`, // Registro con fecha de hoy para el filtro de fecha
        estado: 'Sin Verificar',
      },
      {
        id: 8,
        nombre: 'Pedro Ruiz',
        email: 'pedro.ruiz@mail.com',
        cedula: '77665544',
        fecha: '15/05/2024 14:00',
        estado: 'Sin Verificar',
      }
    ];

    this.allVerifications = rawData.map(row => ({
      ...row,
      actions: [
        {
          label: 'Ver detalle',
          svgIcon: 'eye',
          class: 'text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer',
          action: () => this.openVerificationDetail(row)
        }
      ]
    }));
    this.filteredData = [...this.allVerifications];
    this.totalRecords = this.allVerifications.length;
    this.updatePageData();
  }

  openVerificationDetail(row: any): void {
    const dialogRef = this.dialog.open(VerificationDetailModalComponent, {
      width: '500px',
      data: row,
      panelClass: 'custom-dialog-panel'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;
      
      // Actualizar el estado del registro según la acción del modal
      if (result === 'aprobar') {
        row.estado = 'Aprobada';
      } else if (result === 'rechazar') {
        row.estado = 'Rechazada';
      } else if (result === 'solicitar') {
        row.estado = 'Pendiente';
      }
      
      // Volver a aplicar los filtros para que se actualice la vista y la paginación
      this.applyFilters(
        this.searchControl.value || '',
        this.filterForm.value.estado || 'Todas',
        this.filterForm.value.fecha || 'Todas'
      );
    });
  }

  applyFilters(searchText: string, estado: string, fecha: string) {
    const search = searchText.toLowerCase().trim();
    let filtered = this.allVerifications;

    // 1. Filtrar por texto de búsqueda (Nombre o Cédula)
    if (search) {
      filtered = filtered.filter(row => 
        row.nombre.toLowerCase().includes(search) || 
        row.cedula.includes(search)
      );
    }

    // 2. Filtrar por Estado
    const all = this.allLabel;
    if (estado && estado !== all) {
      filtered = filtered.filter(row => {
        const trans = this.translateStatus(row.estado);
        return trans === estado;
      });
    }

    // 3. Filtrar por Fecha
    if (fecha && fecha !== all) {
      if (fecha === this.translateFecha('Este mes')) {
        // Filtra los registros que corresponden al mes actual (Mayo de 2024 y el mes de hoy)
        const currentMonthYear = '/' + this.getTodayString().substring(3); // Ejemplo: "/06/2026"
        filtered = filtered.filter(row => row.fecha.includes(currentMonthYear) || row.fecha.includes('/05/2024'));
      } else if (fecha === this.translateFecha('Hoy')) {
        const todayStr = this.getTodayString();
        filtered = filtered.filter(row => row.fecha.includes(todayStr));
      }
    }

    this.filteredData = filtered; // keep full filtered list for pagination
    this.totalRecords = filtered.length;
    this.updatePageData();
    this.updateStats();
  }

  // Update displayed data according to current page and size
  private updatePageData(): void {
    const start = (this.pageIndex - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.dataSource.data = this.filteredData.slice(start, end);
  }

  onPageChange(page: number) {
    this.pageIndex = page;
    this.updatePageData();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.pageIndex = 1; // reset to first page
    this.updatePageData();
  }
}
