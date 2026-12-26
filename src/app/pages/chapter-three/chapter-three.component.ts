import { Component, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LessonService } from '../../services/lesson.service';
import { KeyboardGuideComponent } from '../../components/keyboard-guide/keyboard-guide.component';

interface ChapterStep { title: string; help: string; text: string; }
interface KeyAttempt { key: string; correct: boolean; }

@Component({
  selector: 'ts-chapter-three',
  standalone: true,
  imports: [CommonModule, RouterLink, KeyboardGuideComponent],
  templateUrl: './chapter-three.component.html',
  styleUrl: './chapter-three.component.css'
})
export class ChapterThreeComponent implements OnDestroy {
  readonly speedSentences = [
    'You are right.',
    'Where are you?',
    'He is poor.',
    'Old is gold.',
    'All is well.',
    'All is good.',
    'She is a girl.'
  ];

  readonly steps: ChapterStep[] = [
    {
      title: 'Warm-up: Home and Upper Rows',
      help: 'Begin by reviewing the home row and the upper row. Press each key with the correct finger, then return that finger to its home position.',
      text: 'asdf jkl; qwert yuiop asdf jkl; qwert yuiop'
    },
    {
      title: 'Capital Letters and Shift',
      help: 'To type a capital letter, hold the Shift key with the little finger of the opposite hand while pressing the letter. Watch both highlighted fingers on the keyboard guide.',
      text: 'A S D F J K L Q W E R T Y U I O P'
    },
    {
      title: 'Full Stops and Question Marks',
      help: 'Type a full stop (.) with your right ring finger. To type a question mark (?), hold the left Shift key and press the slash (/) key with your right little finger.',
      text: '. . . ? ? . . ?'
    },
    {
      title: 'Typing Short Sentences',
      help: 'Type each complete sentence carefully. Match every capital letter, space and punctuation mark exactly as shown.',
      text: 'You are right. Where are you? He is poor.'
    },
    {
      title: 'Practising More Sentences',
      help: 'Keep a steady rhythm and focus on accuracy. Remember to use a capital letter at the beginning of each sentence and a full stop at the end.',
      text: 'Old is gold. All is well. All is good. She is a girl.'
    },
    {
      title: 'Learning a Few Bottom-Row Keys',
      help: 'Practise the N and B keys. Press N with your right index finger and B with your left index finger. Return each finger to its home position after every reach.',
      text: 'going bad going bad'
    },
    {
      title: 'Keeping Your Fingers in Position',
      help: 'Your fingers may drift when you look at the screen. If you press the wrong key, feel the raised bumps on F and J to find the home position again. A reminder appears after three consecutive mistakes.',
      text: 'f j f j f j f j'
    },
    {
      title: 'Speed and Accuracy Challenge',
      help: 'Type the sentence shown on the screen. Aim for a steady rhythm, maintain at least 90% accuracy and try to beat your personal best words per minute (WPM).',
      text: ''
    }
  ];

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
  private reminderTimer?: ReturnType<typeof setTimeout>;

  constructor(public lessonService: LessonService) {
    this.bestWpm = this.readBestWpm();
    this.pickSpeedSentence();
  }

  get step(): ChapterStep { return this.steps[this.stepIndex]; }
  get text(): string { return this.stepIndex === 7 ? this.speedText : this.step.text; }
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
  get isSpeedRound(): boolean { return this.stepIndex === 7; }

  get requiredShift(): 'SHIFT_LEFT' | 'SHIFT_RIGHT' | null {
    const key = this.target;
    if (!key || key === key.toLowerCase() && key !== '?') return null;
    const physical = key === '?' ? '/' : key.toLowerCase();
    const finger = this.lessonService.fingerFor(physical);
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
    const physical = key === '?' ? '/' : key.toLowerCase();
    const finger = this.lessonService.fingerFor(physical);
    if (key === '?' || key !== key.toLowerCase()) {
      return [finger, finger <= 3 ? 7 : 0];
    }
    return [finger];
  }

  get activeFinger(): number | null { return this.activeFingers[0] ?? null; }

  openStep(index: number): void {
    if (index < 0 || index >= this.steps.length) return;
    if (index > this.stepIndex && !this.canAdvance) return;
    this.stepIndex = index;
    this.resetStep();
    if (index === 7) this.pickSpeedSentence();
  }

  nextStep(): void {
    if (this.canAdvance && this.stepIndex < this.steps.length - 1) {
      this.openStep(this.stepIndex + 1);
    }
  }

  resetStep(): void {
    this.stopClock();
    this.clearReminder();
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
    if (!this.canAdvance && this.stepIndex === 7 && this.history.length) return;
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
    if (element?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element?.tagName ?? '')) return;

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

    const typedKey = event.key;
    this.startClock();
    this.lastKey = typedKey;

    if (!this.text) {
      this.history.push({ key: typedKey, correct: true });
      this.correct++;
      this.wrong = false;
      this.now = Date.now();
      return;
    }

    const expected = this.characters[this.position];
    const needsShift = expected !== expected.toLowerCase() || expected === '?';
    const shiftWasUsed = event.shiftKey || this.shiftDown;
    const isCorrect = typedKey === expected && (!needsShift || shiftWasUsed);
    this.history.push({ key: typedKey, correct: isCorrect });
    if (isCorrect) {
      this.position++;
      this.correct++;
      this.wrong = false;
      this.consecutiveErrors = 0;
      this.showHomeRowReminder = false;
      this.clearReminder();
    } else {
      this.errors++;
      this.consecutiveErrors++;
      this.wrong = true;
      if (this.stepIndex === 6 && this.consecutiveErrors >= 3) {
        this.showHomeRowReminder = true;
      }
    }
    this.now = Date.now();
    if (this.complete && this.stepIndex === 7) this.saveBestWpm();
  }

  @HostListener('document:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    if (event.key === 'Shift') this.shiftDown = false;
  }

  private undoLastKey(): void {
    const last = this.history.pop();
    if (!last) return;
    if (last.correct) {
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
    for (let i = this.history.length - 1; i >= 0 && !this.history[i].correct; i--) count++;
    this.consecutiveErrors = count;
    this.showHomeRowReminder = this.stepIndex === 6 && count >= 3;
  }

  private pickSpeedSentence(): void {
    const current = this.speedText;
    const options = this.speedSentences.filter(sentence => sentence !== current);
    this.speedText = options[Math.floor(Math.random() * options.length)] ?? this.speedSentences[0];
  }

  private startClock(): void {
    if (this.startedAt) return;
    this.startedAt = Date.now();
    this.now = this.startedAt;
    this.clock = setInterval(() => this.now = Date.now(), 1000);
  }

  private saveBestWpm(): void {
    if (this.wpm > this.bestWpm) {
      this.bestWpm = this.wpm;
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem('typingSekho.chapter3.bestWpm', String(this.bestWpm));
      } catch { /* Browser storage may be unavailable. */ }
    }
  }

  private readBestWpm(): number {
    try {
      if (typeof localStorage === 'undefined') return 0;
      return Number(localStorage.getItem('typingSekho.chapter3.bestWpm')) || 0;
    } catch { return 0; }
  }

  private clearReminder(): void {
    if (this.reminderTimer) clearTimeout(this.reminderTimer);
    this.reminderTimer = undefined;
  }

  private stopClock(): void {
    if (this.clock) clearInterval(this.clock);
    this.clock = undefined;
  }

  ngOnDestroy(): void {
    this.stopClock();
    this.clearReminder();
  }
}