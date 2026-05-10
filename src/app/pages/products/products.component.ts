import { DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent } from '@ng-icons/core';
import { ConfirmService } from '../../core/confirm.service';
import { ToastService } from '../../core/toast.service';

export interface Product {
  id: string;
  name: string;
  price: number;
  cost: number;
  stock: number;
  active: boolean;
  profit?: number;
}

@Component({
  selector: 'app-products',
  imports: [DecimalPipe, ReactiveFormsModule, NgIconComponent],
  template: `
    <header class="mb-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            class="mb-1 inline-flex items-center gap-2 rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-fuchsia-800"
          >
            <ng-icon name="heroCube" class="h-3.5 w-3.5" />
            Catálogo
          </p>
          <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900">Productos</h1>
          <p class="mt-2 max-w-xl text-slate-500">
            Precio, costo y margen unitario. Stock con una interfaz clara y acciones seguras.
          </p>
        </div>
      </div>
    </header>

    <form
      class="relative mb-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8"
      [formGroup]="form"
      (ngSubmit)="create()"
    >
      <div
        class="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl"
      ></div>
      <div class="relative flex flex-wrap items-center gap-3 border-b border-slate-100 pb-5">
        <div
          class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md"
        >
          <ng-icon name="heroPlus" class="h-6 w-6" />
        </div>
        <div>
          <h2 class="font-display text-lg font-bold text-slate-900">Alta rápida</h2>
          <p class="text-xs text-slate-500">Completa y guarda en un clic</p>
        </div>
      </div>
      <div class="relative mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <label class="block sm:col-span-2 lg:col-span-1">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Nombre</span
          >
          <input
            formControlName="name"
            class="input-field px-4"
            placeholder="Ej. Perrito especial"
          />
        </label>
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Precio venta</span
          >
          <input
            type="number"
            step="0.01"
            formControlName="price"
            class="input-field px-4 tabular-nums"
          />
        </label>
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Costo</span
          >
          <input
            type="number"
            step="0.01"
            formControlName="cost"
            class="input-field px-4 tabular-nums"
          />
        </label>
        <label class="block">
          <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >Stock</span
          >
          <input type="number" formControlName="stock" class="input-field px-4 tabular-nums" />
        </label>
      </div>
      <div class="relative mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" [disabled]="form.invalid" class="btn-primary">
          <ng-icon name="heroCheckCircle" class="h-5 w-5" />
          Guardar producto
        </button>
        @if (msg()) {
          <span
            class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800"
          >
            <ng-icon name="heroCheckCircle" class="h-4 w-4" />
            {{ msg() }}
          </span>
        }
      </div>
    </form>

    <div
      class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card"
    >
      <div
        class="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-violet-50/40 px-6 py-4"
      >
        <ng-icon name="heroCube" class="h-6 w-6 text-violet-600" />
        <div>
          <h2 class="font-display font-bold text-slate-900">Inventario</h2>
          <p class="text-xs text-slate-500">{{ items().length }} producto(s) registrados</p>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/80">
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                Producto
              </th>
              <th
                class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Precio
              </th>
              <th
                class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Costo
              </th>
              <th
                class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Margen
              </th>
              <th
                class="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 tabular-nums"
              >
                Stock
              </th>
              <th class="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (p of items(); track p.id) {
              <tr class="transition-colors hover:bg-violet-50/30">
                <td class="px-6 py-4">
                  <span class="font-semibold text-slate-900">{{ p.name }}</span>
                </td>
                <td class="px-6 py-4 tabular-nums text-slate-600">
                  {{ p.price | number: '1.2-2' }}
                </td>
                <td class="px-6 py-4 tabular-nums text-slate-600">
                  {{ p.cost | number: '1.2-2' }}
                </td>
                <td class="px-6 py-4 tabular-nums font-semibold text-emerald-700">
                  {{ (p.profit ?? p.price - p.cost) | number: '1.2-2' }}
                </td>
                <td class="px-6 py-4">
                  <span
                    class="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold tabular-nums text-slate-700"
                  >
                    {{ p.stock }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex flex-wrap items-center justify-end gap-2">
                    <button type="button" class="btn-secondary px-3 py-2 text-xs" (click)="openEdit(p)">
                      <ng-icon name="heroPencilSquare" class="h-4 w-4" />
                      Editar
                    </button>
                    <button type="button" class="btn-danger px-3 py-2 text-xs" (click)="remove(p.id)">
                      <ng-icon name="heroTrash" class="h-4 w-4" />
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (editing(); as ed) {
      <div
        class="fixed inset-0 z-[240] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        (click)="closeEdit()"
      >
        <div
          class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 class="font-display text-lg font-bold text-slate-900">Editar producto</h2>
              <p class="mt-1 text-xs text-slate-500">Actualiza precio, costo, stock o nombre</p>
            </div>
            <button
              type="button"
              class="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              (click)="closeEdit()"
              aria-label="Cerrar"
            >
              <ng-icon name="heroXMark" class="h-5 w-5" />
            </button>
          </div>
          <form class="mt-6 space-y-5" [formGroup]="editForm" (ngSubmit)="saveEdit()">
            <label class="block">
              <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                >Nombre</span
              >
              <input formControlName="name" class="input-field px-4" />
            </label>
            <div class="grid gap-4 sm:grid-cols-3">
              <label class="block">
                <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >Precio venta</span
                >
                <input
                  type="number"
                  step="0.01"
                  formControlName="price"
                  class="input-field px-4 tabular-nums"
                />
              </label>
              <label class="block">
                <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >Costo</span
                >
                <input
                  type="number"
                  step="0.01"
                  formControlName="cost"
                  class="input-field px-4 tabular-nums"
                />
              </label>
              <label class="block">
                <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >Stock</span
                >
                <input type="number" formControlName="stock" class="input-field px-4 tabular-nums" />
              </label>
            </div>
            <div class="flex flex-wrap justify-end gap-3 pt-2">
              <button type="button" class="btn-secondary" (click)="closeEdit()">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="editForm.invalid">
                <ng-icon name="heroCheckCircle" class="h-5 w-5" />
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class ProductsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly items = signal<Product[]>([]);
  readonly msg = signal('');
  readonly editing = signal<Product | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    cost: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  readonly editForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    cost: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.http.get<Product[]>('/api/products').subscribe((list) => this.items.set(list));
  }

  create(): void {
    if (this.form.invalid) return;
    this.msg.set('');
    this.http.post<Product>('/api/products', this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ name: '', price: 0, cost: 0, stock: 0 });
        this.msg.set('Producto creado');
        this.toast.success('Producto creado');
        this.reload();
      },
      error: (e) => this.msg.set(e.error?.message ?? 'Error al crear'),
    });
  }

  openEdit(p: Product): void {
    this.editing.set(p);
    this.editForm.patchValue({
      name: p.name,
      price: p.price,
      cost: p.cost,
      stock: p.stock,
    });
  }

  closeEdit(): void {
    this.editing.set(null);
  }

  saveEdit(): void {
    const p = this.editing();
    if (!p || this.editForm.invalid) return;
    const body = this.editForm.getRawValue();
    this.http.patch<Product>(`/api/products/${p.id}`, body).subscribe({
      next: () => {
        this.toast.success('Producto actualizado');
        this.closeEdit();
        this.reload();
      },
      error: (e) =>
        this.toast.error(e.error?.message ?? 'No se pudo guardar el producto'),
    });
  }

  async remove(id: string): Promise<void> {
    const ok = await this.confirm.confirm(
      '¿Eliminar este producto del catálogo? No podrás borrarlo si tiene ventas registradas.'
    );
    if (!ok) return;
    this.http.delete(`/api/products/${id}`).subscribe({
      next: () => {
        this.toast.success('Producto eliminado');
        this.reload();
      },
      error: (e) =>
        this.toast.error(e.error?.message ?? 'No se pudo eliminar el producto'),
    });
  }
}
