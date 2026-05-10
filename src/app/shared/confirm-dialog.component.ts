import { Component, inject } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import { ConfirmService } from '../core/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  imports: [NgIconComponent],
  template: `
    @if (confirmSvc.prompt(); as p) {
      <div
        class="fixed inset-0 z-[250] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        (click)="confirmSvc.answer(false)"
      >
        <div
          class="max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex gap-4">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"
            >
              <ng-icon name="heroExclamationTriangle" class="h-6 w-6" />
            </div>
            <div class="min-w-0 flex-1">
              <h2 class="font-display text-lg font-bold text-slate-900">Confirmar</h2>
              <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ p.message }}</p>
            </div>
          </div>
          <div class="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" class="btn-secondary px-5 py-2.5" (click)="confirmSvc.answer(false)">
              Cancelar
            </button>
            <button type="button" class="btn-danger px-5 py-2.5" (click)="confirmSvc.answer(true)">
              Continuar
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly confirmSvc = inject(ConfirmService);
}
