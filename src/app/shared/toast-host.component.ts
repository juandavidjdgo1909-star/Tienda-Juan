import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast-host',
  imports: [NgClass, NgIconComponent],
  template: `
    <div
      class="pointer-events-none fixed right-4 top-4 z-[300] flex w-[min(100vw-2rem,22rem)] flex-col gap-3"
      aria-live="polite"
    >
      @for (t of toast.items(); track t.id) {
        <div
          class="pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ring-1 ring-slate-900/10 backdrop-blur-sm"
          [ngClass]="{
            'border-emerald-200 bg-emerald-50': t.type === 'success',
            'border-red-200 bg-red-50': t.type === 'error',
            'border-slate-200 bg-white': t.type === 'info',
          }"
          role="status"
        >
          @if (t.type === 'success') {
            <ng-icon
              name="heroCheckCircle"
              class="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
            />
          } @else if (t.type === 'error') {
            <ng-icon
              name="heroExclamationTriangle"
              class="mt-0.5 h-5 w-5 shrink-0 text-red-600"
            />
          } @else {
            <ng-icon
              name="heroSparkles"
              class="mt-0.5 h-5 w-5 shrink-0 text-violet-600"
            />
          }
          <p
            class="min-w-0 flex-1 text-sm font-medium leading-snug"
            [class.text-emerald-950]="t.type === 'success'"
            [class.text-red-950]="t.type === 'error'"
            [class.text-slate-800]="t.type === 'info'"
          >
            {{ t.message }}
          </p>
          <button
            type="button"
            class="shrink-0 rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            (click)="toast.dismiss(t.id)"
            aria-label="Cerrar aviso"
          >
            <ng-icon name="heroXMark" class="h-4 w-4" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  readonly toast = inject(ToastService);
}
