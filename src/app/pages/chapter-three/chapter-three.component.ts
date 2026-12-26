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
      title: 'वार्म-अप: दोनों पंक्तियाँ',
      help: 'पहले घर वाली पंक्ति और ऊपर वाली पंक्ति का अभ्यास करें। हर अक्षर दबाने के बाद उंगली को उसकी शुरुआती जगह पर वापस लाएँ।',
      text: 'asdf jkl; qwert yuiop asdf jkl; qwert yuiop'
    },
    {
      title: 'बड़े अक्षर और Shift',
      help: 'बड़ा अक्षर लिखने के लिए दूसरी तरफ की छोटी उंगली से Shift दबाकर रखें और अक्षर दबाएँ। दोनों उंगलियों को स्क्रीन पर देखें।',
      text: 'A S D F J K L Q W E R T Y U I O P'
    },
    {
      title: 'पूर्ण विराम और प्रश्न चिह्न',
      help: 'पूर्ण विराम (.) दाएँ हाथ की अनामिका से दबाएँ। प्रश्न चिह्न (?) लिखने के लिए बाएँ Shift और दाएँ छोटी उंगली से / दबाएँ।',
      text: '. . . ? ? . . ?'
    },
    {
      title: 'छोटे वाक्य',
      help: 'अब पूरे वाक्य लिखें। बड़े अक्षर और विराम चिह्न बिल्कुल सही होने चाहिए।',
      text: 'You are right. Where are you? He is poor.'
    },
    {
      title: 'कुछ और वाक्य',
      help: 'धीरे और सही टाइप करें। हर वाक्य में बड़े अक्षर और पूर्ण विराम का ध्यान रखें।',
      text: 'Old is gold. All is well. All is good. She is a girl.'
    },
    {
      title: 'नीचे वाली पंक्ति के कुछ अक्षर',
      help: 'अब N और B का अभ्यास करें। N दाएँ हाथ की तर्जनी से और B बाएँ हाथ की तर्जनी से दबाएँ। उंगली को हर बार घर वाली जगह पर लौटाएँ।',
      text: 'going bad going bad'
    },
    {
      title: 'उंगलियों को सही जगह पर रखें',
      help: 'स्क्रीन देखते समय उंगलियाँ अपनी जगह से हट सकती हैं। जैसे F की जगह G दब जाना। F और J के उभरे निशान छूकर उंगलियों को फिर से सही जगह रखें। लगातार 3 गलतियाँ होने पर याद दिलाया जाएगा।',
      text: 'f j f j f j f j'
    },
    {
      title: 'गति अभ्यास',
      help: 'अब एक वाक्य चुनकर तेज़ी और शुद्धता का अभ्यास करें। अपनी सबसे अच्छी गति (WPM) बेहतर करने की कोशिश करें।',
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
      } catch { /* Storage may be disabled by the browser. */ }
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