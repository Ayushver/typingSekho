import { Component, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LessonService } from '../../services/lesson.service';
import { KeyboardGuideComponent } from '../../components/keyboard-guide/keyboard-guide.component';

interface KeyAttempt { key: string; correct: boolean; }

@Component({
  selector: 'ts-chapter-one',
  standalone: true,
  imports: [CommonModule, RouterLink, KeyboardGuideComponent],
  templateUrl: './chapter-one.component.html',
  styleUrl: './chapter-one.component.css'
})
export class ChapterOneComponent implements OnDestroy {
  lessonIndex = 0;
  position = 0;
  errors = 0;
  correct = 0;
  wrong = false;
  startedAt = 0;
  now = 0;
  lastKey = '';
  history: KeyAttempt[] = [];
  private clock?: ReturnType<typeof setInterval>;

  constructor(public lessonService: LessonService) {}

  get lesson() { return this.lessonService.lessons[this.lessonIndex]; }
  get characters(): string[] { return [...this.lesson.text]; }
  get complete(): boolean { return !!this.lesson.text && this.position >= this.characters.length; }
  get target(): string | null {
    return this.lesson.text ? (this.characters[this.position] ?? null) : (this.lastKey || null);
  }
  get activeFinger(): number | null {
    return this.target === null ? null : this.lessonService.fingerFor(this.target);
  }
  get accuracy(): number {
    const attempts = this.correct + this.errors;
    return attempts ? Math.round(this.correct / attempts * 100) : 100;
  }
  get wpm(): number {
    const elapsed = this.startedAt ? Math.max((this.now - this.startedAt) / 60000, 1 / 60000) : 0;
    return elapsed ? Math.round((this.correct / 5) / elapsed) : 0;
  }
  get elapsedSeconds(): number {
    return this.startedAt ? Math.max(0, Math.floor((this.now - this.startedAt) / 1000)) : 0;
  }
  get progressPercent(): number {
    return this.lesson.text ? Math.round(this.position / this.characters.length * 100) : 0;
  }
  get attempts(): number { return this.correct + this.errors; }

  openLesson(index: number): void {
    if (index < 0 || index >= this.lessonService.lessons.length) return;
    this.lessonIndex = index;
    this.reset();
  }

  next(): void {
    this.openLesson(this.lessonIndex === this.lessonService.lessons.length - 1 ? 0 : this.lessonIndex + 1);
  }

  reset(): void {
    this.stopClock();
    this.position = 0;
    this.errors = 0;
    this.correct = 0;
    this.wrong = false;
    this.startedAt = 0;
    this.now = 0;
    this.lastKey = '';
    this.history = [];
  }

  @HostListener('document:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const targetElement = event.target as HTMLElement | null;
    if (targetElement?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(targetElement?.tagName ?? '')) return;

    if (event.key === 'Backspace') {
      if (this.history.length) {
        event.preventDefault();
        this.undoLastKey();
      }
      return;
    }

    if (event.key.length !== 1) return;
    const key = event.key === ' ' ? ' ' : event.key.toLowerCase();
    if (!this.lessonService.keys.some(item => item.ch === key)) return;
    event.preventDefault();

    this.startClock();
    this.lastKey = key;

    if (!this.lesson.text) {
      this.history.push({ key, correct: true });
      this.correct++;
      this.wrong = false;
      this.now = Date.now();
      return;
    }

    if (this.complete) return;
    const isCorrect = key === this.characters[this.position];
    this.history.push({ key, correct: isCorrect });
    if (isCorrect) {
      this.position++;
      this.correct++;
      this.wrong = false;
    } else {
      this.errors++;
      this.wrong = true;
    }
    this.now = Date.now();
  }

  private undoLastKey(): void {
    const last = this.history.pop();
    if (!last) return;
    if (last.correct) {
      this.correct = Math.max(0, this.correct - 1);
      if (this.lesson.text) this.position = Math.max(0, this.position - 1);
    } else {
      this.errors = Math.max(0, this.errors - 1);
    }
    this.wrong = false;
    this.lastKey = this.history[this.history.length - 1]?.key ?? '';
    this.now = Date.now();
    if (!this.history.length) {
      this.stopClock();
      this.startedAt = 0;
      this.now = 0;
    }
  }

  private startClock(): void {
    if (this.startedAt) return;
    this.startedAt = Date.now();
    this.now = this.startedAt;
    this.clock = setInterval(() => this.now = Date.now(), 1000);
  }

  private stopClock(): void {
    if (this.clock) clearInterval(this.clock);
    this.clock = undefined;
  }

  ngOnDestroy(): void { this.stopClock(); }
}