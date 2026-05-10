import { DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent } from '@ng-icons/core';
import { ConfirmService } from '../../core/confirm.service';
import { ToastService } from '../../core/toast.service';

interface CustomerRow {
  id: string;
  name: string;
  phone: string | null;
  balance: number;
}

@Component({
  selector: 'app-customers',
  imports: [DecimalPipe, ReactiveFormsModule, NgIconComponent],
  template: `
    <header class="mb-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            class="mb-1 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900"
          >
            <ng-icon name="heroUsers" class="h-3.5 w-3.5" />
            Relaciones
          </p>
          <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">
            Clientes y fiado
          </h1>
          <p class="mt-2 max-w-xl text-slate-500">
            Saldo claro, lista de deudores destacada y abonos con confirmación visual.
          </p>
        </div>
      </div>
    </header>

    <form
      class="relative mb-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8"
      [formGroup]="newCustomer"
      (ngSubmit)="createCustomer()"
    >
      <div
        class="pointer-events-none absolute -left-16 top-0 h-40 w-40 rounded-full bg-amber-200/25 blur-3xl"
      ></div>
      <div class="relative flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5">
        <div
          class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg"
        >
          <ng-icon name="heroPlus" class="h-6 w-6" />
        </div>
        <div>
          <h2 class="font-display text-lg font-bold text-slate-900">Nuevo cliente</h2>
          <p class="text-xs text-slate-500">Ideal para identificar curso o sección</p>
        </div>
      </div>
      <div class="relative mt-6 grid gap-5 sm:grid-cols-2">
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Nombre</span
          >
          <div class="input-icon-wrap">
            <ng-icon
              name="heroUsers"
              class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-500"
            />
            <input
              formControlName="name"
              placeholder="Ej. Ana — 3º B"
              class="input-field pl-11"
            />
          </div>
        </label>
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Teléfono</span
          >
          <input formControlName="phone" placeholder="Opcional" class="input-field px-4" />
        </label>
      </div>
      <div class="relative mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" [disabled]="newCustomer.invalid" class="btn-primary">
          <ng-icon name="heroCheckCircle" class="h-5 w-5" />
          Guardar cliente
        </button>
        @if (custMsg()) {
          <span
            class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800"
          >
            <ng-icon name="heroCheckCircle" class="h-4 w-4" />
            {{ custMsg() }}
          </span>
        }
      </div>
    </form>

    <section
      class="mb-8 overflow-hidden rounded-3xl border border-amber-200/60 bg-gradient-to-br from-amber-50 to-orange-50/80 shadow-card"
    >
      <div class="flex items-center gap-3 border-b border-amber-200/50 px-6 py-4">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md"
        >
          <ng-icon name="heroExclamationTriangle" class="h-5 w-5" />
        </div>
        <div>
          <h2 class="font-display font-bold text-amber-950">Deudores activos</h2>
          <p class="text-xs text-amber-800/80">Quienes tienen saldo pendiente</p>
        </div>
      </div>
      <div class="p-6">
        @if (!debtors().length) {
          <div class="flex items-center gap-4 rounded-2xl bg-white/60 px-5 py-6 backdrop-blur-sm">
            <ng-icon name="heroCheckCircle" class="h-10 w-10 shrink-0 text-emerald-500" />
            <div>
              <p class="font-semibold text-slate-800">¡Al día!</p>
              <p class="text-sm text-slate-600">No hay deudas pendientes en este momento.</p>
            </div>
          </div>
        } @else {
          <ul class="grid gap-3 sm:grid-cols-2">
            @for (d of debtors(); track d.id) {
              <li
                class="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white px-5 py-4 shadow-sm"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <div
                    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"
                  >
                    <ng-icon name="heroUsers" class="h-5 w-5" />
                  </div>
                  <span class="truncate font-semibold text-slate-900">{{ d.name }}</span>
                </div>
                <span
                  class="shrink-0 rounded-lg bg-amber-100 px-3 py-1.5 font-display text-lg font-bold tabular-nums text-amber-900"
                >
                  {{ d.balance | number: '1.2-2' }}
                </span>
              </li>
            }
          </ul>
        }
      </div>
    </section>

    <div
      class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card"
    >
      <div
        class="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-violet-50/30 px-6 py-4"
      >
        <ng-icon name="heroClipboardDocumentList" class="h-6 w-6 text-violet-600" />
        <div>
          <h2 class="font-display font-bold text-slate-900">Todos los clientes</h2>
          <p class="text-xs text-slate-500">Abonos y saldos</p>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/80">
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                Cliente
              </th>
              <th
                class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Saldo
              </th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                Abono
              </th>
              <th class="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (c of customers(); track c.id) {
              <tr class="align-top transition-colors hover:bg-violet-50/25">
                <td class="px-6 py-4">
                  <span class="font-semibold text-slate-900">{{ c.name }}</span>
                </td>
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums"
                    [class.bg-amber-100]="c.balance > 0"
                    [class.text-amber-900]="c.balance > 0"
                    [class.bg-slate-100]="c.balance <= 0"
                    [class.text-slate-600]="c.balance <= 0"
                  >
                    @if (c.balance > 0) {
                      <ng-icon name="heroCreditCard" class="h-4 w-4" />
                    }
                    {{ c.balance | number: '1.2-2' }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  @if (c.balance > 0) {
                    <div class="flex flex-wrap items-center gap-2">
                      <div class="input-icon-wrap min-w-[120px] flex-1">
                        <ng-icon
                          name="heroBanknotes"
                          class="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
                        />
                        <input
                          type="number"
                          step="0.01"
                          #payIn
                          placeholder="0.00"
                          class="input-field py-2 pl-9 pr-3 text-sm tabular-nums"
                        />
                      </div>
                      <button
                        type="button"
                        class="btn-primary shrink-0 px-4 py-2 text-xs"
                        (click)="pay(c.id, payIn.valueAsNumber)"
                      >
                        <ng-icon name="heroCheckCircle" class="h-4 w-4" />
                        Abonar
                      </button>
                    </div>
                  } @else {
                    <span class="inline-flex items-center gap-1 text-slate-400">
                      <ng-icon name="heroCheckCircle" class="h-4 w-4 text-emerald-500" />
                      Al día
                    </span>
                  }
                </td>
                <td class="px-6 py-4 text-right">
                  @if (c.balance <= 0.001) {
                    <button
                      type="button"
                      class="btn-danger px-3 py-2 text-xs"
                      (click)="removeCustomer(c)"
                    >
                      <ng-icon name="heroTrash" class="h-4 w-4" />
                      Eliminar
                    </button>
                  } @else {
                    <span class="text-xs text-slate-400">—</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class CustomersComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly customers = signal<CustomerRow[]>([]);
  readonly debtors = signal<{ id: string; name: string; balance: number }[]>([]);
  readonly custMsg = signal('');

  readonly newCustomer = this.fb.nonNullable.group({
    name: ['', Validators.required],
    phone: [''],
  });

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.http.get<CustomerRow[]>('/api/customers').subscribe((c) => this.customers.set(c));
    this.http
      .get<{ id: string; name: string; balance: number }[]>('/api/debts')
      .subscribe((d) => this.debtors.set(d));
  }

  createCustomer(): void {
    if (this.newCustomer.invalid) return;
    const { name, phone } = this.newCustomer.getRawValue();
    this.custMsg.set('');
    this.http
      .post('/api/customers', { name, phone: phone || null })
      .subscribe({
        next: () => {
          this.newCustomer.reset({ name: '', phone: '' });
          this.custMsg.set('Cliente creado');
          this.toast.success('Cliente creado');
          this.reload();
        },
        error: (e) => {
          this.custMsg.set('Error al crear');
          this.toast.error(e.error?.message ?? 'No se pudo crear el cliente');
        },
      });
  }

  pay(customerId: string, amount: number): void {
    if (amount == null || Number.isNaN(amount) || amount <= 0) {
      this.toast.info('Indica un importe de abono mayor que cero');
      return;
    }
    this.http.post(`/api/customers/${customerId}/payments`, { amount }).subscribe({
      next: () => {
        this.toast.success('Abono registrado');
        this.reload();
      },
      error: (e) =>
        this.toast.error(e.error?.message ?? 'No se pudo registrar el abono'),
    });
  }

  async removeCustomer(c: CustomerRow): Promise<void> {
    if (c.balance > 0.001) {
      this.toast.error('No puedes eliminar un cliente con saldo pendiente.');
      return;
    }
    const ok = await this.confirm.confirm(
      `¿Eliminar a «${c.name}»? Se eliminarán los abonos registrados de este cliente; las ventas en fiado quedarán sin cliente asociado.`
    );
    if (!ok) return;
    this.http.delete(`/api/customers/${c.id}`).subscribe({
      next: () => {
        this.toast.success('Cliente eliminado');
        this.reload();
      },
      error: (e) =>
        this.toast.error(e.error?.message ?? 'No se pudo eliminar el cliente'),
    });
  }
}
