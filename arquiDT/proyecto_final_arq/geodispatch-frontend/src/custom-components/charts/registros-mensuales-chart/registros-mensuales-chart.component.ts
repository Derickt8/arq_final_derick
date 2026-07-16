import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface MonthStat {
  name: string;
  count: number;
  y: number;
  x: number;
}

@Component({
  selector: 'app-registros-mensuales-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './registros-mensuales-chart.component.html',
  styleUrl: './registros-mensuales-chart.component.scss'
})
export class RegistrosMensualesChartComponent {
  @Input() users: any[] = [];

  get monthlyStats(): MonthStat[] {
    const months = [];
    const now = new Date();
    
    // Generar los últimos 4 meses terminando en el mes actual
    for (let i = 3; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthLabel = d.toLocaleString('es-ES', { month: 'short' });
      // Capitalizar la primera letra y remover el punto si existe (ej: "oct.")
      const capitalizedLabel = (monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)).replace('.', '');
      
      // Contar usuarios registrados en este mes y año específico
      const count = this.users.filter(u => {
        if (!u.rawUser?.createdAt) return false;
        const createDate = new Date(u.rawUser.createdAt);
        return createDate.getMonth() === d.getMonth() && createDate.getFullYear() === d.getFullYear();
      }).length;
      
      months.push({
        name: capitalizedLabel,
        count,
        dMonth: d.getMonth(),
        dYear: d.getFullYear()
      });
    }

    // Mapear los conteos a coordenadas Y en el SVG (viewBox="0 0 314 110")
    // Rango Y: 90 (para count = 0) a 20 (para count = maximo)
    const counts = months.map(m => m.count);
    const max = Math.max(...counts, 1); // Evitar división por cero

    return months.map((m, idx) => {
      const y = 90 - (m.count / max) * 70;
      return {
        name: m.name,
        count: m.count,
        y,
        x: idx * 86.4 // Distancia horizontal uniforme
      };
    });
  }

  get percentageIncrease(): string {
    const stats = this.monthlyStats;
    const prev = stats[2]?.count || 0;
    const curr = stats[3]?.count || 0;
    
    if (prev === 0) {
      return curr > 0 ? `+100%` : `0%`;
    }
    
    const pct = ((curr - prev) / prev) * 100;
    const sign = pct >= 0 ? '+' : '';
    return `${sign}${pct.toFixed(1)}%`;
  }

  get svgLinePath(): string {
    const stats = this.monthlyStats;
    if (stats.length < 4) return '';
    
    const p0 = stats[0];
    const p1 = stats[1];
    const p2 = stats[2];
    const p3 = stats[3];
    
    // Curva bezier suavizada entre los 4 puntos
    return `M 0 ${p0.y} C 43.2 ${p0.y}, 43.2 ${p1.y}, 86.4 ${p1.y} C 129.6 ${p1.y}, 129.6 ${p2.y}, 172.8 ${p2.y} C 216 ${p2.y}, 216 ${p3.y}, 259.2 ${p3.y}`;
  }

  get svgAreaPath(): string {
    const linePath = this.svgLinePath;
    if (!linePath) return '';
    // Cerrar el trazado por el fondo para el degradado
    return `${linePath} L 259.2 110 L 0 110 Z`;
  }

  get lastPoint(): MonthStat {
    const stats = this.monthlyStats;
    return stats[stats.length - 1] || { name: '', count: 0, y: 90, x: 259.2 };
  }
}
