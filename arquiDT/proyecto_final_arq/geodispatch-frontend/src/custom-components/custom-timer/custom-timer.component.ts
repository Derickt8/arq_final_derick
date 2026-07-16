import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-timer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-timer.component.html',
  styleUrls: [],
})
export class CustomTimerComponent implements OnInit, OnDestroy {
  // 3 minutes and 45 seconds = 225 seconds
  readonly totalTime = 225;
  timeRemaining = signal<number>(225);
  isRunning = signal<boolean>(true);
  
  // Circunferencia del círculo SVG (r = 50 => 2 * pi * r = 314.159)
  readonly strokeDasharray = 314.159;
  
  private timerInterval: any = null;

  ngOnInit(): void {
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  startTimer(): void {
    if (this.timerInterval) return;
    
    this.isRunning.set(true);
    this.timerInterval = setInterval(() => {
      this.timeRemaining.update((prev) => {
        if (prev <= 1) {
          this.clearTimer();
          this.isRunning.set(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  pauseTimer(): void {
    this.clearTimer();
    this.isRunning.set(false);
  }

  formatTime(): string {
    const minutes = Math.floor(this.timeRemaining() / 60);
    const seconds = this.timeRemaining() % 60;
    
    const minStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const secStr = seconds < 10 ? `0${seconds}` : `${seconds}`;
    
    return `${minStr}:${secStr}`;
  }

  getStrokeDashoffset(): number {
    const progress = this.timeRemaining() / this.totalTime;
    return this.strokeDasharray - (progress * this.strokeDasharray);
  }

  private clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
}
