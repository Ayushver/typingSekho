import { Component, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { KeyboardGuideComponent } from '../../components/keyboard-guide/keyboard-guide.component';
import { CHAPTER_THREE_STEPS, SPEED_SENTENCES } from '../../data/chapter-three-lessons';
import { ChapterStep } from '../../models/chapter-step.model';
import { LessonService } from '../../services/lesson.service';
import { ChapterThreeProgressService } from '../../services/chapter-three-progress.service';

interface KeyAttempt {
  key: string;
  correct: boolean;
}

@Component({
  selector: 'ts-chapter-three',
  standalone: true,
  imports: [CommonModule, RouterLink, KeyboardGuideComponent],
  templateUrl: './chapter-three.component.html',
  styleUrl: './chapter-three.component.css'
})
export class ChapterThreeComponent implements OnDestroy {
  readonly steps = CHAPTER_THREE_STEPS;

  stepIndex = 0;
  position = 0;
  errors = 0;
  correct = 0;
  wrong = false;
  startedAt = 0;
  now = 0;
  lastKey = '';
  consecutiveErrors = 0;
  showHomeRowReminder = false;
  shiftDown = false;
  history: KeyAttempt[] = [];
  speedText = '';
  bestWpm = 0;

  private clock?: ReturnType<typeof setInterval>;

  constructor(
    public readonly lessonService: LessonService,
    private readonly progressService: ChapterThreeProgressService
  ) {
    this.bestWpm = this.progressService.getBestWpm();
    this.pickSpeedSentence();
  }

  get step(): ChapterStep {
    return this.steps[this.stepIndex];
  }

  get text(): string {
    return this.isSpeedRound ? this.speedText : this.step.text;
  }

  get characters(): string[] {
    return [...this.text];
  }

  get complete(): boolean {
    return !!this.text && this.position >= this.characters.length;
  }

  get target(): string | null {
    return this.text ? (this.characters[this.position] ?? null) : (this.lastKey || null);
  }

  get accuracy(): number {
    const attempts = this.correct + this.errors;
    return attempts ? Math.round((this.correct / attempts) * 100) : 100;
  }

  get wpm(): number {
    const elapsedMinutes = this.startedAt
      ? Math.max((this.now - this.startedAt) / 60000, 1 / 60000)
      : 0;

    return elapsedMinutes ? Math.round((this.correct / 5) / elapsedMinutes) : 0;
  }

  get elapsedSeconds(): number {
    return this.startedAt
      ? Math.max(0, Math.floor((this.now - this.startedAt) / 1000))
      : 0;
  }

  get progressPercent(): number {
    return this.text ? Math.round((this.position / this.characters.length) * 100) : 0;
  }

  get canAdvance(): boolean {
    return this.complete && this.accuracy >= 90;
  }

  get isSpeedRound(): boolean {
    return this.stepIndex === this.steps.length - 1;
  }

  get requiredShift(): 'SHIFT_LEFT' | 'SHIFT_RIGHT' | null {
    const key = this.target;
    if (!key || (key === key.toLowerCase() && key !== '?')) return null;

    const physicalKey = key === '?' ? '/' : key.toLowerCase();
    const finger = this.lessonService.fingerFor(physicalKey);
    return finger <= 3 ? 'SHIFT_RIGHT' : 'SHIFT_LEFT';
  }

  get activeKeys(): string[] {
    const key = this.target;
    if (!key) return [];
    if (key === ' ') return [' '];
    if (key === '?') return ['/', 'SHIFT_LEFT'];

    if (key !== key.toLowerCase()) {
      return [key.toLowerCase(), this.requiredShift ?? 'SHIFT_LEFT'];
    }

    return [key];
  }

  get activeFingers(): number[] {
    const key = this.target;
    if (!key) return [];

    const physicalKey = key === '?' ? '/' : key.toLowerCase();
    const finger = this.lessonService.fingerFor(physicalKey);

    if (key === '?' || key !== key.toLowerCase()) {
      return [finger, finger <= 3 ? 7 : 0];
    }

    return [finger];
  }

  get activeFinger(): number | null {
    return this.activeFingers[0] ?? null;
  }

  openStep(index: number): void {
    if (index < 0 || index >= this.steps.length) return;
    if (index > this.stepIndex && !this.canAdvance) return;

    this.stepIndex = index;
    this.resetStep();

    if (this.isSpeedRound) this.pickSpeedSentence();
  }

  nextStep(): void {
    if (this.canAdvance && this.stepIndex < this.steps.length - 1) {
      this.openStep(this.stepIndex + 1);
    }
  }

  resetStep(): void {
    this.stopClock();
    this.position = 0;
    this.errors = 0;
    this.correct = 0;
    this.wrong = false;
    this.startedAt = 0;
    this.now = 0;
    this.lastKey = '';
    this.consecutiveErrors = 0;
    this.showHomeRowReminder = false;
    this.shiftDown = false;
    this.history = [];
  }

  newSpeedSentence(): void {
    if (!this.canAdvance && this.isSpeedRound && this.history.length) return;

    this.pickSpeedSentence();
    this.resetStep();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Shift') {
      this.shiftDown = true;
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;

    const element = event.target as HTMLElement | null;
    const isFormControl = ['INPUT', 'TEXTAREA', 'SELECT'].includes(element?.tagName ?? '');
    if (element?.isContentEditable || isFormControl) return;

    if (event.key === 'Backspace') {
      if (this.history.length) {
        event.preventDefault();
        this.undoLastKey();
      }
      return;
    }

    if (event.key.length !== 1) return;
    event.preventDefault();
    if (this.text && this.complete) return;

    this.lastKey = event.key;
    this.startClock();

    if (!this.text) {
      this.history.push({ key: event.key, correct: true });
      this.correct++;
      this.wrong = false;
      this.now = Date.now();
      return;
    }

    const expectedKey = this.characters[this.position];
    const requiresShift = expectedKey !== expectedKey.toLowerCase() || expectedKey === '?';
    const shiftUsed = event.shiftKey || this.shiftDown;
    const isCorrect = event.key === expectedKey && (!requiresShift || shiftUsed);

    this.history.push({ key: event.key, correct: isCorrect });

    if (isCorrect) {
      this.position++;
      this.correct++;
      this.wrong = false;
      this.consecutiveErrors = 0;
      this.showHomeRowReminder = false;
    } else {
      this.errors++;
      this.consecutiveErrors++;
      this.wrong = true;

      if (this.stepIndex === 6 && this.consecutiveErrors >= 3) {
        this.showHomeRowReminder = true;
      }
    }

    this.now = Date.now();
    if (this.complete && this.isSpeedRound) this.saveBestWpm();
  }

  @HostListener('document:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    if (event.key === 'Shift') this.shiftDown = false;
  }

  private undoLastKey(): void {
    const lastAttempt = this.history.pop();
    if (!lastAttempt) return;

    if (lastAttempt.correct) {
      this.correct = Math.max(0, this.correct - 1);
      if (this.text) this.position = Math.max(0, this.position - 1);
    } else {
      this.errors = Math.max(0, this.errors - 1);
    }

    this.recountConsecutiveErrors();
    this.wrong = false;
    this.lastKey = this.history[this.history.length - 1]?.key ?? '';
    this.now = Date.now();

    if (!this.history.length) {
      this.stopClock();
      this.startedAt = 0;
      this.now = 0;
    }
  }

  private recountConsecutiveErrors(): void {
    let count = 0;

    for (let index = this.history.length - 1; index >= 0 && !this.history[index].correct; index--) {
      count++;
    }

    this.consecutiveErrors = count;
    this.showHomeRowReminder = this.stepIndex === 6 && count >= 3;
  }

  private pickSpeedSentence(): void {
    const alternatives = SPEED_SENTENCES.filter(sentence => sentence !== this.speedText);
    const randomIndex = Math.floor(Math.random() * alternatives.length);
    this.speedText = alternatives[randomIndex] ?? SPEED_SENTENCES[0];
  }

  private startClock(): void {
    if (this.startedAt) return;

    this.startedAt = Date.now();
    this.now = this.startedAt;
    this.clock = setInterval(() => {
      this.now = Date.now();
    }, 1000);
  }

  private saveBestWpm(): void {
    this.bestWpm = this.progressService.saveBestWpm(this.wpm);
  }

  private stopClock(): void {
    if (this.clock) clearInterval(this.clock);
    this.clock = undefined;
  }

  ngOnDestroy(): void {
    this.stopClock();
  }
}
