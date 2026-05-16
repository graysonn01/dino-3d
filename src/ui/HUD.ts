import { HI_SCORE_KEY } from '../utils/constants';

export class HUD {
  private scoreEl: HTMLElement;
  private hiScoreEl: HTMLElement;
  private messageEl: HTMLElement;
  private gameOverEl: HTMLElement;
  private finalScoreEl: HTMLElement;

  constructor() {
    this.scoreEl = document.getElementById('score')!;
    this.hiScoreEl = document.getElementById('hi-score')!;
    this.messageEl = document.getElementById('message')!;
    this.gameOverEl = document.getElementById('game-over')!;
    this.finalScoreEl = document.getElementById('final-score')!;
    this.showHiScore();
  }

  private showHiScore(): void {
    const hi = localStorage.getItem(HI_SCORE_KEY);
    if (hi) {
      this.hiScoreEl.textContent = `HI ${hi.padStart(5, '0')}`;
    }
  }

  setScore(score: number): void {
    this.scoreEl.textContent = String(Math.floor(score)).padStart(5, '0');
  }

  setIdleMessage(visible: boolean): void {
    this.messageEl.classList.toggle('visible', visible);
  }

  showGameOver(score: number): void {
    const floored = Math.floor(score);
    this.finalScoreEl.textContent = `Score: ${floored}`;
    this.gameOverEl.classList.remove('hidden');
    this.messageEl.classList.remove('visible');

    const prev = parseInt(localStorage.getItem(HI_SCORE_KEY) ?? '0', 10);
    if (floored > prev) {
      localStorage.setItem(HI_SCORE_KEY, String(floored));
    }
    this.showHiScore();
  }

  hideGameOver(): void {
    this.gameOverEl.classList.add('hidden');
  }

  setNightMode(night: boolean): void {
    document.body.classList.toggle('night', night);
  }
}
