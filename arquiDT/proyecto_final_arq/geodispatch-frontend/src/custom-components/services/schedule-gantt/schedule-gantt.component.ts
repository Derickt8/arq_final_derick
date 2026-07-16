import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface Task {
  id: string;
  title: string;
  type: 'inspeccion' | 'instalacion';
  client: string;
  location: string;
  startTime?: string; // e.g. "09:00"
  endTime?: string;   // e.g. "11:30"
  duration: number;  // in minutes, e.g. 150
  status: 'asignado' | 'en_progreso' | 'completada';
  technicianId?: string;
  itemsUsed?: any[];
  checklist?: any[];
  signature?: string;
  hasConflict?: boolean;
}

export interface Technician {
  id: string;
  name: string;
  role: string;
  avatar: string;
  maxHours: number; // e.g. 8
}

@Component({
  selector: 'app-schedule-gantt',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule],
  templateUrl: './schedule-gantt.component.html',
  styleUrl: './schedule-gantt.component.scss'
})
export class ScheduleGanttComponent {
  @Input() technicians: Technician[] = [];
  @Input() tasks: Task[] = [];
  
  @Output() taskSelected = new EventEmitter<Task>();
  @Output() taskAssigned = new EventEmitter<{ task: Task; technicianId: string; startTime: string }>();
  @Output() taskUpdated = new EventEmitter<Task>();
  @Output() delayPushed = new EventEmitter<{ technicianId: string; startFromTaskIndex: number; delayMinutes: number }>();
  @Output() swapTasks = new EventEmitter<{ task1Id: string; task2Id: string }>();
  @Output() taskUnassigned = new EventEmitter<Task>();
  @Output() taskDeleted = new EventEmitter<string>();

  // Calendar boundaries
  startHour = 8; // 08:00
  endHour = 18;  // 18:00
  totalMinutes = (this.endHour - this.startHour) * 60; // 600 minutes

  hoursList: string[] = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  headerHours: string[] = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  // Drag over states
  activeDragTechnicianId: string | null = null;
  activeDragHourSlot: string | null = null;

  // Track task selected for options
  selectedTaskOptionsId: string | null = null;

  constructor() {}

  // Calculate left and width percentages for Gantt blocks
  getTaskStyle(task: Task) {
    if (!task.startTime || !task.endTime) {
      return { left: '0%', width: '0%', display: 'none' };
    }
    const startMin = this.timeToMinutes(task.startTime);
    const endMin = this.timeToMinutes(task.endTime);
    
    const startDiff = startMin - (this.startHour * 60);
    const duration = endMin - startMin;

    const leftPercent = (startDiff / this.totalMinutes) * 100;
    const widthPercent = (duration / this.totalMinutes) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${widthPercent}%`
    };
  }

  // Calculate left and width for the travel buffer (30 minutes prior to task start)
  getBufferStyle(task: Task) {
    if (!task.startTime) {
      return { left: '0%', width: '0%', display: 'none' };
    }
    const startMin = this.timeToMinutes(task.startTime);
    const bufferDuration = 30; // 30 minutes buffer
    const bufferStartMin = startMin - bufferDuration;
    
    const startDiff = bufferStartMin - (this.startHour * 60);
    
    // Clamp to start of grid if travel starts before 08:00
    const clampedStartDiff = Math.max(0, startDiff);
    const clampedDuration = bufferStartMin < (this.startHour * 60) 
      ? bufferDuration - ((this.startHour * 60) - bufferStartMin)
      : bufferDuration;

    const leftPercent = (clampedStartDiff / this.totalMinutes) * 100;
    const widthPercent = (clampedDuration / this.totalMinutes) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${widthPercent}%`,
      display: clampedDuration <= 0 ? 'none' : 'block'
    };
  }

  // Calculate workload capacity for a technician
  getTechnicianWorkload(techId: string): { hours: number; percentage: number; isOverloaded: boolean } {
    const techTasks = this.tasks.filter(t => t.technicianId === techId);
    let totalMin = 0;
    techTasks.forEach(t => {
      if (t.startTime && t.endTime) {
        totalMin += (this.timeToMinutes(t.endTime) - this.timeToMinutes(t.startTime));
      }
    });
    
    const totalHours = totalMin / 60;
    const percentage = (totalHours / 8) * 100; // base 8-hour workday
    
    return {
      hours: parseFloat(totalHours.toFixed(1)),
      percentage: Math.min(percentage, 100),
      isOverloaded: totalHours > 8
    };
  }

  // Convert "HH:MM" to minutes from midnight
  timeToMinutes(timeStr: string): number {
    const parts = timeStr.split(':');
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  }

  // Convert minutes from midnight to "HH:MM"
  minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  // Drag & Drop Handlers
  onDragOver(event: DragEvent, technicianId: string, hourSlot: string) {
    event.preventDefault();
    this.activeDragTechnicianId = technicianId;
    this.activeDragHourSlot = hourSlot;
  }

  onDragLeave() {
    this.activeDragTechnicianId = null;
    this.activeDragHourSlot = null;
  }

  onDrop(event: DragEvent, technicianId: string, hourSlot: string) {
    event.preventDefault();
    this.activeDragTechnicianId = null;
    this.activeDragHourSlot = null;

    const taskDataStr = event.dataTransfer?.getData('application/json');
    if (!taskDataStr) return;

    try {
      const draggedTask = JSON.parse(taskDataStr) as Task;
      this.taskAssigned.emit({
        task: draggedTask,
        technicianId: technicianId,
        startTime: hourSlot
      });
    } catch (e) {
      console.error('Error parsing dragged task data', e);
    }
  }

  // Click handler
  selectTask(task: Task) {
    this.taskSelected.emit(task);
  }

  // Quick Action Menu Trigger
  toggleOptions(event: MouseEvent, taskId: string) {
    event.stopPropagation();
    if (this.selectedTaskOptionsId === taskId) {
      this.selectedTaskOptionsId = null;
    } else {
      this.selectedTaskOptionsId = taskId;
    }
  }

  closeOptions() {
    this.selectedTaskOptionsId = null;
  }

  unassignTask(task: Task) {
    this.closeOptions();
    this.taskUnassigned.emit(task);
  }

  deleteTask(task: Task) {
    this.closeOptions();
    this.taskDeleted.emit(task.id);
  }

  isTechPopoverOpen(techId: string): boolean {
    if (!this.selectedTaskOptionsId) return false;
    const task = this.tasks.find(t => t.id === this.selectedTaskOptionsId);
    return task ? task.technicianId === techId : false;
  }

  // Reprogramming recommendations
  pushSubsequentTasks(task: Task, delayMinutes: number) {
    this.closeOptions();
    if (!task.technicianId || !task.startTime) return;
    
    // Find index of this task in technician's day tasks (sorted by start time)
    const techTasks = this.tasks
      .filter(t => t.technicianId === task.technicianId)
      .sort((a, b) => this.timeToMinutes(a.startTime || '00:00') - this.timeToMinutes(b.startTime || '00:00'));
    
    const taskIndex = techTasks.findIndex(t => t.id === task.id);
    if (taskIndex !== -1) {
      this.delayPushed.emit({
        technicianId: task.technicianId,
        startFromTaskIndex: taskIndex,
        delayMinutes: delayMinutes
      });
    }
  }

  reassignTaskToTech(task: Task, targetTechId: string) {
    this.closeOptions();
    if (!task.startTime) return;
    this.taskAssigned.emit({
      task: task,
      technicianId: targetTechId,
      startTime: task.startTime
    });
  }

  // Suggest free technicians for conflict resolution
  getAlternativeTechnicians(task: Task): Technician[] {
    if (!task.startTime || !task.endTime) return [];
    return this.technicians.filter(t => {
      if (t.id === task.technicianId) return false;
      // Check if this technician has a free slot matching task's start/end time
      const taskStart = this.timeToMinutes(task.startTime || '00:00');
      const taskEnd = this.timeToMinutes(task.endTime || '00:00');

      const conflicts = this.tasks.filter(other => 
        other.technicianId === t.id &&
        other.startTime && other.endTime &&
        !(this.timeToMinutes(other.endTime) <= taskStart || this.timeToMinutes(other.startTime) >= taskEnd)
      );
      
      return conflicts.length === 0;
    });
  }
}
