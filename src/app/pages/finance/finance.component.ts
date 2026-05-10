import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent } from '@ng-icons/core';

interface Summary {
  period: { from: string | null; to: string | null };
  cash: { income: number; expense: number; balance: number };
  allCash: { income: number; expense: number; balance: number };
  sales: { invoicedTotal: number; estimatedProfitFromSales: number };
}

interface Movement {
  id: string;
  type: string;
  amount: number;
  category: string;
  note: string | null;
  movementAt: string;
}

@Component({
  selector: 'app-finance',
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, NgIconComponent],
  template: `
    <header class="mb-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            class="mb-1 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-800"
          >
            <ng-icon name="heroBanknotes" class="h-3.5 w-3.5" />
            Tesorería
          </p>
          <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Finanzas</h1>
          <p class="mt-2 max-w-xl text-slate-500">
            Caja acumulada, KPIs por período y registro de gastos con trazabilidad.
          </p>
        </div>
      </div>
    </header>

    @if (summary(); as s) {
      <section
        class="mb-8 overflow-hidden rounded-3xl border border-violet-200/80 bg-gradient-to-br from-violet-50 to-white p-6 shadow-card sm:p-8"
      >
        <div class="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-violet-800/70">
              Caja total acumulada
            </p>
            <p class="mt-2 font-display text-4xl font-bold tabular-nums text-violet-950">
              {{ s.allCash.balance | number: '1.2-2' }}
            </p>
            <p class="mt-1 text-sm text-slate-500">
              Todo lo registrado en caja: ventas de contado, abonos y gastos.
            </p>
          </div>
          <div class="grid min-w-[260px] flex-1 gap-3 sm:max-w-md sm:grid-cols-2">
            <div class="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <p class="text-xs font-bold uppercase tracking-wider text-emerald-800/70">
                Entradas
              </p>
              <p class="mt-1 font-display text-xl font-bold tabular-nums text-emerald-900">
                {{ s.allCash.income | number: '1.2-2' }}
              </p>
            </div>
            <div class="rounded-2xl border border-red-200 bg-red-50 p-4">
              <p class="text-xs font-bold uppercase tracking-wider text-red-800/70">Salidas</p>
              <p class="mt-1 font-display text-xl font-bold tabular-nums text-red-900">
                {{ s.allCash.expense | number: '1.2-2' }}
              </p>
            </div>
          </div>
        </div>
      </section>
    }

    <form
      class="mb-8 flex flex-wrap items-end gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card"
      [formGroup]="range"
      (ngSubmit)="refreshPeriod()"
    >
      <div class="flex items-center gap-2 text-slate-600">
        <ng-icon name="heroCalendarDays" class="h-6 w-6 text-violet-600" />
        <span class="text-sm font-semibold text-slate-700">Período</span>
      </div>
      <label class="block">
        <span class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
          >Desde</span
        >
        <input type="date" formControlName="from" class="input-field px-4" />
      </label>
      <label class="block">
        <span class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
          >Hasta</span
        >
        <input type="date" formControlName="to" class="input-field px-4" />
      </label>
      <button type="submit" class="btn-secondary">
        <ng-icon name="heroArrowPath" class="h-5 w-5" />
        Actualizar
      </button>
    </form>

    @if (summary(); as s) {
      <div class="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div
          class="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-card"
        >
          <div class="flex items-center justify-between">
            <div
              class="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
            >
              <ng-icon name="heroArrowTrendingUp" class="h-6 w-6" />
            </div>
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-800/70"
              >Caja in</span
            >
          </div>
          <p class="mt-4 font-display text-2xl font-bold tabular-nums text-emerald-900">
            {{ s.cash.income | number: '1.2-2' }}
          </p>
          <p class="text-sm text-emerald-800/70">Ingresos registrados</p>
        </div>
        <div
          class="rounded-3xl border border-red-200/80 bg-gradient-to-br from-red-50 to-white p-6 shadow-card"
        >
          <div class="flex items-center justify-between">
            <div
              class="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500 text-white shadow-lg shadow-red-500/25"
            >
              <ng-icon name="heroBanknotes" class="h-6 w-6 rotate-180" />
            </div>
            <span class="text-xs font-bold uppercase tracking-wider text-red-800/70">Gastos</span>
          </div>
          <p class="mt-4 font-display text-2xl font-bold tabular-nums text-red-900">
            {{ s.cash.expense | number: '1.2-2' }}
          </p>
          <p class="text-sm text-red-800/70">Salidas de caja</p>
        </div>
        <div
          class="rounded-3xl border border-violet-200/80 bg-gradient-to-br from-violet-50 to-white p-6 shadow-card sm:col-span-2 xl:col-span-1"
        >
          <div class="flex items-center justify-between">
            <div
              class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-lg"
            >
              <ng-icon name="heroCurrencyDollar" class="h-6 w-6" />
            </div>
            <span class="text-xs font-bold uppercase tracking-wider text-violet-800/70"
              >Balance</span
            >
          </div>
          <p class="mt-4 font-display text-2xl font-bold tabular-nums text-violet-950">
            {{ s.cash.balance | number: '1.2-2' }}
          </p>
          <p class="text-sm text-violet-800/70">Ingresos − gastos (caja)</p>
        </div>
        <div
          class="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:col-span-2 xl:col-span-2"
        >
          <div class="flex flex-wrap items-center gap-6">
            <div class="min-w-[140px] flex-1">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Facturación</p>
              <p class="mt-1 font-display text-xl font-bold tabular-nums text-slate-900">
                {{ s.sales.invoicedTotal | number: '1.2-2' }}
              </p>
            </div>
            <div class="h-12 w-px bg-slate-200 hidden sm:block"></div>
            <div class="min-w-[140px] flex-1">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">
                Margen ventas
              </p>
              <p class="mt-1 font-display text-xl font-bold tabular-nums text-fuchsia-700">
                {{ s.sales.estimatedProfitFromSales | number: '1.2-2' }}
              </p>
            </div>
          </div>
        </div>
      </div>
    }

    <form
      class="relative mb-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8"
      [formGroup]="expenseForm"
      (ngSubmit)="addExpense()"
    >
      <div
        class="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-red-100/50 blur-3xl"
      ></div>
      <div class="relative flex items-center gap-3 border-b border-slate-100 pb-5">
        <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500 text-white shadow-md">
          <ng-icon name="heroBanknotes" class="h-6 w-6" />
        </div>
        <div>
          <h2 class="font-display text-lg font-bold text-slate-900">Registrar gasto</h2>
          <p class="text-xs text-slate-500">Se refleja al instante en movimientos</p>
        </div>
      </div>
      <div class="relative mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Monto</span
          >
          <input
            type="number"
            step="0.01"
            formControlName="amount"
            class="input-field px-4 tabular-nums"
          />
        </label>
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Categoría</span
          >
          <input
            formControlName="category"
            placeholder="INSUMOS, transporte…"
            class="input-field px-4"
          />
        </label>
        <label class="block sm:col-span-2 lg:col-span-1">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Nota</span
          >
          <input formControlName="note" class="input-field px-4" />
        </label>
      </div>
      <div class="relative mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" [disabled]="expenseForm.invalid" class="btn-primary">
          <ng-icon name="heroPlus" class="h-5 w-5" />
          Guardar gasto
        </button>
        @if (expMsg()) {
          <span
            class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800"
          >
            <ng-icon name="heroCheckCircle" class="h-4 w-4" />
            {{ expMsg() }}
          </span>
        }
      </div>
    </form>

    <div
      class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card"
    >
      <div
        class="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-violet-50/50 px-6 py-4"
      >
        <ng-icon name="heroClipboardDocumentList" class="h-6 w-6 text-indigo-600" />
        <div>
          <h2 class="font-display font-bold text-slate-900">Movimientos de caja</h2>
          <p class="text-xs text-slate-500">Ingresos y egresos del período</p>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/80">
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Fecha
              </th>
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Tipo
              </th>
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Categoría
              </th>
              <th
                class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Monto
              </th>
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Nota
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (m of movements(); track m.id) {
              <tr class="hover:bg-slate-50/50">
                <td class="px-6 py-3.5 text-slate-600">{{ m.movementAt | date: 'short' }}</td>
                <td class="px-6 py-3.5">
                  @if (m.type === 'INCOME') {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900"
                    >
                      <ng-icon name="heroArrowTrendingUp" class="h-3.5 w-3.5" />
                      Ingreso
                    </span>
                  } @else {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-900"
                    >
                      <ng-icon name="heroBanknotes" class="h-3.5 w-3.5" />
                      Gasto
                    </span>
                  }
                </td>
                <td class="px-6 py-3.5 font-medium text-slate-800">{{ m.category }}</td>
                <td
                  class="px-6 py-3.5 font-bold tabular-nums"
                  [class.text-emerald-700]="m.type === 'INCOME'"
                  [class.text-red-600]="m.type === 'EXPENSE'"
                >
                  {{ m.type === 'EXPENSE' ? '-' : '+' }}{{ m.amount | number: '1.2-2' }}
                </td>
                <td class="max-w-[220px] truncate px-6 py-3.5 text-slate-500" [title]="m.note ?? ''">
                  {{ m.note ?? '—' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class FinanceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  readonly summary = signal<Summary | null>(null);
  readonly movements = signal<Movement[]>([]);
  readonly expMsg = signal('');

  readonly range = this.fb.nonNullable.group({
    from: [''],
    to: [''],
  });

  readonly expenseForm = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    category: ['INSUMOS', Validators.required],
    note: [''],
  });

  ngOnInit(): void {
    this.refreshPeriod();
  }

  refreshPeriod(): void {
    this.loadSummary();
    this.loadMovements();
  }

  loadSummary(): void {
    const { from, to } = this.range.getRawValue();
    const params: Record<string, string> = {};
    if (from) params['from'] = new Date(from + 'T00:00:00').toISOString();
    if (to) params['to'] = new Date(to + 'T23:59:59').toISOString();
    const q = new URLSearchParams(params).toString();
    const url = q ? `/api/finance/summary?${q}` : '/api/finance/summary';
    this.http.get<Summary>(url).subscribe((s) => this.summary.set(s));
  }

  loadMovements(): void {
    const { from, to } = this.range.getRawValue();
    const params: Record<string, string> = {};
    if (from) params['from'] = new Date(from + 'T00:00:00').toISOString();
    if (to) params['to'] = new Date(to + 'T23:59:59').toISOString();
    const q = new URLSearchParams(params).toString();
    const url = q ? `/api/finance/movements?${q}` : '/api/finance/movements';
    this.http.get<Movement[]>(url).subscribe((m) => this.movements.set(m));
  }

  addExpense(): void {
    if (this.expenseForm.invalid) return;
    this.expMsg.set('');
    const { amount, category, note } = this.expenseForm.getRawValue();
    this.http
      .post('/api/finance/expenses', { amount, category, note: note || null })
      .subscribe({
        next: () => {
          this.expMsg.set('Gasto registrado');
          this.expenseForm.patchValue({ amount: 0, category: 'INSUMOS', note: '' });
          this.refreshPeriod();
        },
        error: () => this.expMsg.set('Error al guardar'),
      });
  }
}
