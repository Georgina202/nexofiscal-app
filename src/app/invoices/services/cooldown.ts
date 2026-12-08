import { DestroyRef, signal } from '@angular/core';

/** Cuenta regresiva para respetar la espera que indica el servidor tras un HTTP 429. */
export class Cooldown {
  readonly remaining = signal(0);
  private timer?: ReturnType<typeof setInterval>;

  constructor(destroyRef: DestroyRef) {
    destroyRef.onDestroy(() => clearInterval(this.timer));
  }

  start(seconds: number): void {
    clearInterval(this.timer);
    this.remaining.set(Math.ceil(seconds));
    this.timer = setInterval(() => {
      const left = this.remaining() - 1;
      this.remaining.set(Math.max(left, 0));
      if (left <= 0) clearInterval(this.timer);
    }, 1000);
  }
}
