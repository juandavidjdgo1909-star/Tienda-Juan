import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent } from '@ng-icons/core';
import { ToastService } from '../../core/toast.service';
import type { Product } from '../products/products.component';

interface CustomerRow {
  id: string;
  name: string;
  balance: number;
}

interface CartLine {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

@Component({
  selector: 'app-sales',
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, NgIconComponent],
  template: `
    <header class="mb-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            class="mb-1 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-800"
          >
            <ng-icon name="heroShoppingCart" class="h-3.5 w-3.5" />
            Punto de venta
          </p>
          <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Ventas</h1>
          <p class="mt-2 max-w-xl text-slate-500">
            Carrito, cobro en efectivo o fiado, y historial con etiquetas visuales.
          </p>
        </div>
      </div>
    </header>

    <div class="grid gap-6 lg:grid-cols-2">
      <form
        class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
        [formGroup]="addLineForm"
        (ngSubmit)="addLine()"
      >
        <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <ng-icon name="heroPlus" class="h-5 w-5" />
          </div>
          <div>
            <h2 class="font-display font-bold text-slate-900">Añadir línea</h2>
            <p class="text-xs text-slate-500">Producto y cantidad</p>
          </div>
        </div>
        <label class="mt-5 block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Producto</span
          >
          <div class="relative">
            <ng-icon
              name="heroCube"
              class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-500"
            />
            <select
              formControlName="productId"
              class="input-field appearance-none pl-11 pr-10"
            >
              <option value="">Selecciona…</option>
              @for (p of products(); track p.id) {
                <option [value]="p.id">
                  {{ p.name }} — {{ p.price | number: '1.2-2' }} ({{ p.stock }} uds.)
                </option>
              }
            </select>
            <ng-icon
              name="heroChevronDown"
              class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
          </div>
        </label>
        <label class="mt-4 block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Cantidad</span
          >
          <input
            type="number"
            min="1"
            formControlName="qty"
            class="input-field px-4 tabular-nums"
          />
        </label>
        <button type="submit" [disabled]="addLineForm.invalid" class="btn-dark mt-6 w-full sm:w-auto">
          <ng-icon name="heroShoppingCart" class="h-5 w-5" />
          Añadir al carrito
        </button>
      </form>

      <form
        class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
        [formGroup]="saleForm"
        (ngSubmit)="submitSale()"
      >
        <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md"
          >
            <ng-icon name="heroBanknotes" class="h-5 w-5" />
          </div>
          <div>
            <h2 class="font-display font-bold text-slate-900">Cobrar</h2>
            <p class="text-xs text-slate-500">Método y cliente si aplica</p>
          </div>
        </div>
        <label class="mt-5 block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Pago</span
          >
          <select formControlName="paymentMethod" class="input-field px-4">
            <option value="CASH">Efectivo</option>
            <option value="CREDIT">Fiado</option>
          </select>
        </label>
        @if (saleForm.value.paymentMethod === 'CREDIT') {
          <label class="mt-4 block">
            <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >Cliente</span
            >
            <div class="relative">
              <ng-icon
                name="heroUsers"
                class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-500"
              />
              <select formControlName="customerId" class="input-field appearance-none pl-11 pr-4">
                <option value="">Selecciona cliente…</option>
                @for (c of customers(); track c.id) {
                  <option [value]="c.id">
                    {{ c.name }} — debe {{ c.balance | number: '1.2-2' }}
                  </option>
                }
              </select>
            </div>
          </label>
        }
        <div
          class="mt-6 flex items-center justify-between rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-4 text-white shadow-lg"
        >
          <span class="text-sm font-medium text-slate-300">Total a cobrar</span>
          <span class="font-display text-2xl font-bold tabular-nums">
            {{ cartTotal() | number: '1.2-2' }}
          </span>
        </div>
        <button
          type="submit"
          [disabled]="saleForm.invalid || !cart().length || busy()"
          class="btn-primary mt-5 w-full py-3.5"
        >
          @if (busy()) {
            <ng-icon name="heroArrowPath" class="h-5 w-5 animate-spin" />
            Procesando…
          } @else {
            <ng-icon name="heroCheckCircle" class="h-5 w-5" />
            Registrar venta
          }
        </button>
        @if (saleMsg()) {
          <p
            class="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-center text-sm font-bold text-emerald-800"
          >
            <ng-icon name="heroCheckCircle" class="h-5 w-5" />
            {{ saleMsg() }}
          </p>
        }
      </form>
    </div>

    <section class="mt-8 rounded-3xl border border-slate-200/80 bg-white shadow-card">
      <div
        class="flex items-center gap-3 border-b border-slate-100 px-6 py-4"
      >
        <ng-icon name="heroShoppingCart" class="h-6 w-6 text-fuchsia-600" />
        <h2 class="font-display font-bold text-slate-900">Carrito</h2>
      </div>
      <div class="p-6">
        @if (!cart().length) {
          <div class="flex flex-col items-center py-10 text-center">
            <div class="rounded-2xl bg-slate-100 p-5 text-slate-400">
              <ng-icon name="heroShoppingCart" class="h-12 w-12" />
            </div>
            <p class="mt-4 font-medium text-slate-600">Tu carrito está vacío</p>
          </div>
        } @else {
          <ul class="space-y-2">
            @for (line of cart(); track line.productId) {
              <li
                class="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3"
              >
                <span class="min-w-0 flex-1 font-semibold text-slate-800"
                  >{{ line.name }} × {{ line.qty }}</span
                >
                <span class="tabular-nums font-medium text-slate-600">{{
                  line.price * line.qty | number: '1.2-2'
                }}</span>
                <button type="button" class="btn-danger" (click)="removeLine(line.productId)">
                  <ng-icon name="heroXMark" class="h-4 w-4" />
                  Quitar
                </button>
              </li>
            }
          </ul>
        }
      </div>
    </section>

    <section class="mt-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card">
      <div
        class="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-fuchsia-50/30 px-6 py-4"
      >
        <ng-icon name="heroClipboardDocumentList" class="h-6 w-6 text-fuchsia-600" />
        <div>
          <h2 class="font-display font-bold text-slate-900">Últimas ventas</h2>
          <p class="text-xs text-slate-500">Historial reciente</p>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/80">
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Fecha
              </th>
              <th
                class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Total
              </th>
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Pago
              </th>
              <th class="px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Cliente
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (s of recent(); track s.id) {
              <tr class="hover:bg-violet-50/20">
                <td class="px-6 py-3.5 text-slate-600">{{ s.saleAt | date: 'short' }}</td>
                <td class="px-6 py-3.5 font-semibold tabular-nums text-slate-900">
                  {{ s.total | number: '1.2-2' }}
                </td>
                <td class="px-6 py-3.5">
                  @if (s.paymentMethod === 'CREDIT') {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900"
                    >
                      <ng-icon name="heroCreditCard" class="h-3.5 w-3.5" />
                      Fiado
                    </span>
                  } @else {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900"
                    >
                      <ng-icon name="heroBanknotes" class="h-3.5 w-3.5" />
                      Efectivo
                    </span>
                  }
                </td>
                <td class="px-6 py-3.5 text-slate-600">{{ s.customer?.name ?? '—' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class SalesComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly products = signal<Product[]>([]);
  readonly customers = signal<CustomerRow[]>([]);
  readonly cart = signal<CartLine[]>([]);
  readonly recent = signal<
    {
      id: string;
      saleAt: string;
      total: number;
      paymentMethod: string;
      customer: { name: string } | null;
    }[]
  >([]);
  readonly busy = signal(false);
  readonly saleMsg = signal('');

  readonly cartTotal = computed(() =>
    this.cart().reduce((s, l) => s + l.price * l.qty, 0)
  );

  readonly addLineForm = this.fb.nonNullable.group({
    productId: ['', Validators.required],
    qty: [1, [Validators.required, Validators.min(1)]],
  });

  readonly saleForm = this.fb.nonNullable.group({
    paymentMethod: ['CASH' as 'CASH' | 'CREDIT'],
    customerId: [''],
  });

  ngOnInit(): void {
    this.reloadCatalog();
    this.loadRecent();
  }

  private reloadCatalog(): void {
    this.http.get<Product[]>('/api/products').subscribe((p) => {
      this.products.set(p.filter((x) => x.active && x.stock > 0));
    });
    this.http.get<CustomerRow[]>('/api/customers').subscribe((c) => this.customers.set(c));
  }

  loadRecent(): void {
    this.http
      .get<
        {
          id: string;
          saleAt: string;
          total: number;
          paymentMethod: string;
          customer: { name: string } | null;
        }[]
      >('/api/sales')
      .subscribe((r) => this.recent.set(r.slice(0, 25)));
  }

  addLine(): void {
    if (this.addLineForm.invalid) return;
    const { productId, qty } = this.addLineForm.getRawValue();
    const p = this.products().find((x) => x.id === productId);
    if (!p || qty > p.stock) {
      this.toast.error('Stock insuficiente o producto no disponible');
      return;
    }
    const cur = [...this.cart()];
    const idx = cur.findIndex((l) => l.productId === productId);
    if (idx >= 0) cur[idx] = { ...cur[idx], qty: cur[idx].qty + qty };
    else cur.push({ productId, name: p.name, price: p.price, qty });
    this.cart.set(cur);
    this.addLineForm.patchValue({ productId: '', qty: 1 });
  }

  removeLine(productId: string): void {
    this.cart.set(this.cart().filter((l) => l.productId !== productId));
  }

  submitSale(): void {
    const lines = this.cart().map((l) => ({ productId: l.productId, quantity: l.qty }));
    if (!lines.length) return;
    const { paymentMethod, customerId } = this.saleForm.getRawValue();
    if (paymentMethod === 'CREDIT' && !customerId) {
      this.toast.info('Selecciona un cliente para registrar la venta a fiado');
      return;
    }
    this.busy.set(true);
    this.saleMsg.set('');
    this.http
      .post('/api/sales', {
        lines,
        paymentMethod,
        customerId: paymentMethod === 'CREDIT' ? customerId : null,
      })
      .subscribe({
        next: () => {
          this.cart.set([]);
          this.saleMsg.set('Venta registrada correctamente');
          this.toast.success('Venta registrada');
          this.busy.set(false);
          this.reloadCatalog();
          this.loadRecent();
        },
        error: (e) => {
          this.busy.set(false);
          this.toast.error(e.error?.message ?? 'No se pudo registrar la venta');
        },
      });
  }
}
