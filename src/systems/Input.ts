export class Input {
  private jumpPressed = false;
  private duckHeld = false;
  private actionPressed = false;

  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      this.jumpPressed = true;
      this.actionPressed = true;
    }
    if (e.code === 'ArrowDown') {
      e.preventDefault();
      this.duckHeld = true;
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'ArrowDown') {
      this.duckHeld = false;
    }
  };

  private onPointerDown = () => {
    this.jumpPressed = true;
    this.actionPressed = true;
  };

  private onPointerUp = () => {
    this.duckHeld = false;
  };

  consumeJump(): boolean {
    if (!this.jumpPressed) return false;
    this.jumpPressed = false;
    return true;
  }

  consumeAction(): boolean {
    if (!this.actionPressed) return false;
    this.actionPressed = false;
    return true;
  }

  isDucking(): boolean {
    return this.duckHeld;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
  }
}
