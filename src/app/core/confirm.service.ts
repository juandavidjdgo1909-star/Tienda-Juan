import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly prompt = signal<{ message: string; resolve: (v: boolean) => void } | null>(null);

  confirm(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.prompt.set({ message, resolve });
    });
  }

  answer(value: boolean): void {
    const p = this.prompt();
    if (!p) return;
    this.prompt.set(null);
    p.resolve(value);
  }
}
