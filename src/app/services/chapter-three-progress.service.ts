import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ChapterThreeProgressService {
  private readonly bestWpmKey = 'typingSekho.chapter3.bestWpm';

  getBestWpm(): number {
    try {
      if (typeof localStorage === 'undefined') return 0;
      return Number(localStorage.getItem(this.bestWpmKey)) || 0;
    } catch {
      return 0;
    }
  }

  saveBestWpm(currentWpm: number): number {
    const bestWpm = Math.max(this.getBestWpm(), currentWpm);

    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.bestWpmKey, String(bestWpm));
      }
    } catch {
      // Browser storage may be unavailable or disabled.
    }

    return bestWpm;
  }
}
