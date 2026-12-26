import { Component, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { KeyboardGuideComponent } from '../../components/keyboard-guide/keyboard-guide.component';
import { CHAPTER_FOUR_STEPS } from '../../data/chapter-four-lessons';
import { ChapterStep } from '../../models/chapter-step.model';
import { LessonService } from '../../services/lesson.service';

interface KeyAttempt { key: string; correct: boolean; }

@Component({
  selector: 'ts-chapter-four',
  standalone: true,
  imports: [CommonModule, RouterLink, KeyboardGuideComponent],
  templateUrl: './chapter-four.component.html',
  styleUrl: './chapter-four.component.css'
})
export class ChapterFourComponent implements OnDestroy {
  readonly steps = CHAPTER_FOUR_STEPS;
  stepIndex = 0;
  position = 0;
  errors = 0;
  correct = 0;
  wrong = false;
  startedAt = 0;
  now = 0;
  lastKey = '';
  shiftDown = false;
  history: KeyAttempt[] = [];
  reachingKey: string | null = null;
  private clock?: ReturnType<typeof setInterval>;
  private reachTimer?: ReturnType<typeof setTimeout>;

  constructor(public readonly lessonService: LessonService) {}

  get step(): ChapterStep { return this.steps[this.stepIndex]; }
  get text(): string { return this.step.text; }
  get characters(): string[] { return [...this.text]; }
  get complete(): boolean { return !!this.text && this.position >= this.characters.length; }
  get target(): string | null { return this.text ? (this.characters[this.position] ?? null) : (this.lastKey || null); }
  get accuracy(): number {
    const attempts = this.correct + this.errors;
    return attempts ? Math.round((this.correct / attempts) * 100) : 100;
  }
  get wpm(): number {
    const minutes = this.startedAt ? Math.max((this.now - this.startedAt) / 60000, 1 / 60000) : 0;
    return minutes ? Math.round((this.correct / 5) / minutes) : 0;
  }
  get elapsedSeconds(): number {
    return this.startedAt ? Math.max(0, Math.floor((this.now - this.startedAt) / 1000)) : 0;
  }
  get progressPercent(): number {
    return this.text ? Math.round((this.position / this.characters.length) * 100) : 0;
  }
  get canAdvance(): boolean { return this.complete && this.accuracy >= 90; }
  get requiredShift(): 'SHIFT_LEFT' | 'SHIFT_RIGHT' | null {
    const key = this.target;
    if (!key || (key === key.toLowerCase() && key !== '?')) return null;
    const finger = this.lessonService.fingerFor(key.toLowerCase());
    return finger <= 3 ? 'SHIFT_RIGHT' : 'SHIFT_LEFT';
  }
  get activeKeys(): string[] {
    const key = this.target;
    if (!key) return [];
    if (key === ' ') return [' '];
    if (key !== key.toLowerCase()) return [key.toLowerCase(), this.requiredShift ?? 'SHIFT_LEFT'];
    return [key];
  }
  get activeFingers(): number[] {
    const key = this.target;
    if (!key) return [];
    const finger = this.lessonService.fingerFor(key.toLowerCase());
    if (key !== key.toLowerCase()) return [finger, finger <= 3 ? 7 : 0];
    return [finger];
  }
  get activeFinger(): number | null { return this.activeFingers[0] ?? null; }

  openStep(index: number): void {
    if (index < 0 || index >= this.steps.length || (index > this.stepIndex && !this.canAdvance)) return;
    this.stepIndex = index;
    this.resetStep();
  }
  nextStep(): void {
    if (this.canAdvance && this.stepIndex < this.steps.length - 1) this.openStep(this.stepIndex + 1);
  }
  resetStep(): void {
    this.stopClock();
    this.clearReach();
    this.position = 0; this.errors = 0; this.correct = 0; this.wrong = false;
    this.startedAt = 0; this.now = 0; this.lastKey = ''; this.shiftDown = false; this.history = [];
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Shift') { this.shiftDown = true; return; }
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const element = event.target as HTMLElement | null;
    if (element?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element?.tagName ?? '')) return;
    if (event.key === 'Backspace') {
      if (this.history.length) { event.preventDefault(); this.undoLastKey(); }
      return;
    }
    if (event.key.length !== 1) return;
    const key = /^[a-z]$/i.test(event.key) ? (event.shiftKey || this.shiftDown ? event.key : event.key.toLowerCase()) : event.key;
    const supported = this.lessonService.keys.some(item => item.ch === key.toLowerCase()) || key === ' ';
    if (!supported) return;
    event.preventDefault();
    if (this.text && this.complete) return;
    this.lastKey = key;
    this.reachingKey = key.toLowerCase();
    if (this.reachTimer) clearTimeout(this.reachTimer);
    this.reachTimer = setTimeout(() => this.reachingKey = null, 240);
    this.startClock();

    if (!this.text) {
      this.history.push({ key, correct: true }); this.correct++; this.wrong = false; this.now = Date.now(); return;
    }
    const expected = this.characters[this.position];
    const requiresShift = expected !== expected.toLowerCase();
    const isCorrect = key === expected && (!requiresShift || event.shiftKey || this.shiftDown);
    this.history.push({ key, correct: isCorrect });
    if (isCorrect) { this.position++; this.correct++; this.wrong = false; }
    else { this.errors++; this.wrong = true; }
    this.now = Date.now();
  }

  @HostListener('document:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void { if (event.key === 'Shift') this.shiftDown = false; }

  private undoLastKey(): void {
    const attempt = this.history.pop();
    if (!attempt) return;
    if (attempt.correct) { this.correct = Math.max(0, this.correct - 1); if (this.text) this.position = Math.max(0, this.position - 1); }
    else this.errors = Math.max(0, this.errors - 1);
    this.wrong = false;
    this.lastKey = this.history[this.history.length - 1]?.key ?? '';
    this.now = Date.now();
    if (!this.history.length) { this.stopClock(); this.startedAt = 0; this.now = 0; }
  }
  private startClock(): void {
    if (this.startedAt) return;
    this.startedAt = Date.now(); this.now = this.startedAt;
    this.clock = setInterval(() => this.now = Date.now(), 1000);
  }
  private stopClock(): void { if (this.clock) clearInterval(this.clock); this.clock = undefined; }
  private clearReach(): void {
    if (this.reachTimer) clearTimeout(this.reachTimer);
    this.reachTimer = undefined; this.reachingKey = null;
  }
  ngOnDestroy(): void { this.stopClock(); this.clearReach(); }
}
