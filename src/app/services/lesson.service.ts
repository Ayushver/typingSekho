import { Injectable } from '@angular/core';
import { Lesson, KeyboardKey } from '../models/lesson.model';

@Injectable({ providedIn: 'root' })
export class LessonService {
  readonly lessons: Lesson[] = [
    { title: 'Home Row Position', text: 'fff jjj fff jjj', help: 'Place your left fingers on A, S, D and F, and your right fingers on J, K, L and semicolon. Keep both index fingers on F and J.' },
    { title: 'Left Hand', text: 'asdf asdf fdsa fdsa', help: 'Use the left little finger for A, ring finger for S, middle finger for D and index finger for F. Return to the home row after every reach.' },
    { title: 'Right Hand', text: 'jkl; jkl; ;lkj ;lkj', help: 'Use the right index finger for J, middle finger for K, ring finger for L and little finger for semicolon.' },
    { title: 'Both Hands', text: 'asdf jkl; asdf jkl;', help: 'Use both hands together. Press the space bar with either thumb. Keep your wrists relaxed and eyes on the screen.' },
    { title: 'Reach to G and H', text: 'fgf jhj fghj hjfg', help: 'Reach G with your left index finger and H with your right index finger. Return to F and J after each reach.' },
    { title: 'Home Row Words', text: 'ask dad; all fall; salad; flask;', help: 'Build rhythm with short words and punctuation. Accuracy comes first; speed will improve with consistent practice.' },
    { title: 'Free Practice', text: '', help: 'Free practice: type any supported letter, number or punctuation mark. Watch the keyboard and hand guide to learn which finger to use.' }
  ];

  readonly fingerNames = [
    'Left little finger', 'Left ring finger', 'Left middle finger', 'Left index finger',
    'Right index finger', 'Right middle finger', 'Right ring finger', 'Right little finger', 'Thumb'
  ];

  private readonly fingerMap: Record<string, number> = this.createFingerMap();
  readonly keys: KeyboardKey[] = this.buildKeyboard();

  fingerFor(key: string): number {
    return this.fingerMap[key.toLowerCase()] ?? 8;
  }

  private createFingerMap(): Record<string, number> {
    const map: Record<string, number> = {};
    const groups = [
      '1qaz', '2wsx', '3edc', '4rfv5tgb',
      '6yhn7ujm', '8ik,', '9ol.', "0p;/'-=[]\\"
    ];
    groups.forEach((group, finger) => [...group].forEach(key => map[key] = finger));
    map[' '] = 8;
    return map;
  }

  private buildKeyboard(): KeyboardKey[] {
    const rows = [
      { keys: '1234567890-=', offset: 0 },
      { keys: 'qwertyuiop[]', offset: 14 },
      { keys: "asdfghjkl;'", offset: 28 },
      { keys: 'zxcvbnm,./', offset: 48 }
    ];
    const result: KeyboardKey[] = [];
    rows.forEach((row, rowIndex) => {
      [...row.keys].forEach((key, index) => result.push({
        ch: key, x: 14 + row.offset + index * 48, y: rowIndex * 52,
        w: 44, h: 43, finger: this.fingerFor(key)
      }));
    });
    result.push({ ch: ' ', x: 174, y: 214, w: 290, h: 43, finger: 8 });
    return result;
  }
}