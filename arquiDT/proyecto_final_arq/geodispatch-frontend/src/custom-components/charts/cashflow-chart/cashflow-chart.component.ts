import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cashflow-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cashflow-chart.component.html',
  styleUrl: './cashflow-chart.component.scss'
})
export class CashflowChartComponent implements OnChanges {
  @Input() incomes: number[] = [2450, 1800, 4200, 3100, 5200, 2900, 6100];
  @Input() expenses: number[] = [1200, 3400, 1500, 2900, 2100, 1800, 2500];
  @Input() labels: string[] = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

  // Viewport dimensions for SVG
  width = 500;
  height = 200;
  paddingTop = 15;
  paddingBottom = 25;
  paddingLeft = 10;
  paddingRight = 10;

  // Render variables
  incomeLinePath = '';
  incomeAreaPath = '';
  expenseLinePath = '';
  expenseAreaPath = '';

  // Active hover/highlight coordinates
  activeIncomePoint = { x: 0, y: 0, val: 0 };
  activeExpensePoint = { x: 0, y: 0, val: 0 };

  // Vertical grid line X positions
  gridLines: { x: number; label: string }[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['incomes'] || changes['expenses'] || changes['labels']) {
      this.generateChartPaths();
    }
  }

  generateChartPaths(): void {
    const n = this.labels.length;
    if (n === 0) return;

    // Determine max value for scaling
    const maxVal = Math.max(
      ...this.incomes,
      ...this.expenses,
      1000 // default minimum scale roof
    ) * 1.1; // Add 10% headroom

    const chartWidth = this.width - this.paddingLeft - this.paddingRight;
    const chartHeight = this.height - this.paddingTop - this.paddingBottom;

    const pointsIncome: { x: number; y: number }[] = [];
    const pointsExpense: { x: number; y: number }[] = [];
    this.gridLines = [];

    for (let i = 0; i < n; i++) {
      // Calculate X coordinate: distribute across width
      const x = this.paddingLeft + (i / (n - 1)) * chartWidth;
      
      // Calculate Y coordinate: scale based on value
      const incY = this.height - this.paddingBottom - (this.incomes[i] / maxVal) * chartHeight;
      const expY = this.height - this.paddingBottom - (this.expenses[i] / maxVal) * chartHeight;

      pointsIncome.push({ x, y: incY });
      pointsExpense.push({ x, y: expY });

      this.gridLines.push({ x, label: this.labels[i] });
    }

    // Generate SVG path descriptions
    this.incomeLinePath = this.getBezierPath(pointsIncome);
    this.incomeAreaPath = `${this.incomeLinePath} L ${pointsIncome[n-1].x} ${this.height - this.paddingBottom} L ${pointsIncome[0].x} ${this.height - this.paddingBottom} Z`;

    this.expenseLinePath = this.getBezierPath(pointsExpense);
    this.expenseAreaPath = `${this.expenseLinePath} L ${pointsExpense[n-1].x} ${this.height - this.paddingBottom} L ${pointsExpense[0].x} ${this.height - this.paddingBottom} Z`;

    // Highlight the last points
    if (pointsIncome.length > 0) {
      this.activeIncomePoint = { x: pointsIncome[n-1].x, y: pointsIncome[n-1].y, val: this.incomes[n-1] };
      this.activeExpensePoint = { x: pointsExpense[n-1].x, y: pointsExpense[n-1].y, val: this.expenses[n-1] };
    }
  }

  /**
   * Generates a smooth cubic bezier SVG path from points
   */
  private getBezierPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return '';
    let d = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      
      // Control points for cubic Bezier curves
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;

      d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    return d;
  }
}
