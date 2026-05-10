import { DecimalPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import { ToastService } from '../../core/toast.service';

export interface TodaySummary {
  date: string;
  totalSold: number;
  totalProfit: number;
  topProducts: { name: string; qty: number }[];
  pendingDebts: number;
  debtorsCount: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe, NgIconComponent],
  template: `
    <header class="mb-10">
      <div class="flex flex-col gap-6 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div>
          <p
            class="mb-1 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700"
          >
            <ng-icon name="heroSparkles" class="h-3.5 w-3.5" />
            Hoy
          </p>
          <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Panel en vivo
          </h1>
          <p class="mt-2 max-w-xl text-slate-500">
            Métricas del día, margen estimado y estado del fiado — todo visible de un vistazo.
          </p>
        </div>
        <div
          class="flex flex-col gap-3 rounded-2xl border border-violet-200/80 bg-white/90 p-4 shadow-sm sm:flex-row sm:items-end"
        >
          <label class="block min-w-[160px]">
            <span class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >Día a exportar</span
            >
            <input
              type="date"
              class="input-field px-3 py-2"
              [value]="exportDate()"
              (change)="onExportDate($event)"
            />
          </label>
          <button
            type="button"
            class="btn-secondary shrink-0"
            [disabled]="exportBusy()"
            (click)="downloadSalesExcel()"
          >
            @if (exportBusy()) {
              <ng-icon name="heroArrowPath" class="h-5 w-5 animate-spin" />
              Generando…
            } @else {
              <ng-icon name="heroArrowDownTray" class="h-5 w-5 text-violet-600" />
              Descargar Excel del día
            }
          </button>
        </div>
      </div>
    </header>

    @if (err()) {
      <div
        class="mb-8 flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50/90 p-5 text-red-900 shadow-sm"
        role="alert"
      >
        <div
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600"
        >
          <ng-icon name="heroExclamationTriangle" class="h-6 w-6" />
        </div>
        <div>
          <p class="font-semibold">No se pudo cargar</p>
          <p class="mt-1 text-sm text-red-800/90">{{ err() }}</p>
        </div>
      </div>
    }

    @if (data(); as d) {
      <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div class="stat-ring from-violet-500/35 to-fuchsia-500/20">
          <div class="stat-inner">
            <div class="flex items-start justify-between gap-4">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-500/35"
              >
                <ng-icon name="heroCurrencyDollar" class="h-6 w-6" />
              </div>
              <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Vendido</span>
            </div>
            <p class="mt-4 font-display text-3xl font-bold tabular-nums text-slate-900">
              {{ d.totalSold | number: '1.2-2' }}
            </p>
            <p class="mt-1 text-sm text-slate-500">Facturación del día</p>
          </div>
        </div>

        <div class="stat-ring from-emerald-500/30 to-teal-500/15">
          <div class="stat-inner">
            <div class="flex items-start justify-between gap-4">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30"
              >
                <ng-icon name="heroArrowTrendingUp" class="h-6 w-6" />
              </div>
              <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Margen</span>
            </div>
            <p class="mt-4 font-display text-3xl font-bold tabular-nums text-emerald-700">
              {{ d.totalProfit | number: '1.2-2' }}
            </p>
            <p class="mt-1 text-sm text-slate-500">Ganancia estimada por líneas</p>
          </div>
        </div>

        <div class="stat-ring from-amber-500/35 to-orange-500/20 sm:col-span-2 xl:col-span-1">
          <div class="stat-inner">
            <div class="flex items-start justify-between gap-4">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/35"
              >
                <ng-icon name="heroCreditCard" class="h-6 w-6" />
              </div>
              <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Fiado</span>
            </div>
            <p class="mt-4 font-display text-3xl font-bold tabular-nums text-amber-900">
              {{ d.pendingDebts | number: '1.2-2' }}
            </p>
            <p class="mt-1 flex items-center gap-2 text-sm text-amber-800/80">
              <ng-icon name="heroUsers" class="h-4 w-4" />
              {{ d.debtorsCount }} persona(s) con saldo pendiente
            </p>
          </div>
        </div>
      </div>

      <section
        class="mt-10 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card"
      >
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-violet-50/30 px-6 py-5"
        >
          <div class="flex items-center gap-3">
            <div
              class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-md"
            >
              <ng-icon name="heroClipboardDocumentList" class="h-5 w-5" />
            </div>
            <div>
              <h2 class="font-display text-lg font-bold text-slate-900">Top del día</h2>
              <p class="text-xs text-slate-500">Productos más vendidos hoy</p>
            </div>
          </div>
        </div>
        <div class="p-6">
          @if (!d.topProducts.length) {
            <div class="flex flex-col items-center justify-center py-12 text-center">
              <div class="rounded-2xl bg-slate-100 p-4 text-slate-400">
                <ng-icon name="heroCube" class="h-10 w-10" />
              </div>
              <p class="mt-4 font-medium text-slate-600">Sin ventas aún hoy</p>
              <p class="text-sm text-slate-400">Registra tu primera venta en el módulo Ventas</p>
            </div>
          } @else {
            <ul class="divide-y divide-slate-100">
              @for (p of d.topProducts; track p.name; let i = $index) {
                <li class="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <span
                    class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 font-display text-sm font-bold text-violet-700"
                  >
                    {{ i + 1 }}
                  </span>
                  <span class="min-w-0 flex-1 font-semibold text-slate-800">{{ p.name }}</span>
                  <span
                    class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm font-bold tabular-nums text-slate-700"
                  >
                    {{ p.qty }}
                    <span class="text-xs font-medium text-slate-500">uds.</span>
                  </span>
                </li>
              }
            </ul>
          }
        </div>
      </section>
    }
  `,
  styles: `
    .stat-ring {
      @apply rounded-3xl bg-gradient-to-br p-[1px] shadow-card;
    }
    .stat-inner {
      @apply h-full rounded-[1.4rem] bg-white p-6;
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);

  readonly data = signal<TodaySummary | null>(null);
  readonly err = signal<string | null>(null);
  readonly exportDate = signal(DashboardComponent.localDateStr(new Date()));
  readonly exportBusy = signal(false);

  private static localDateStr(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  ngOnInit(): void {
    this.http.get<TodaySummary>('/api/dashboard/today').subscribe({
      next: (d) => this.data.set(d),
      error: () => this.err.set('¿La API está en marcha en el puerto 3000?'),
    });
  }

  onExportDate(ev: Event): void {
    const v = (ev.target as HTMLInputElement).value;
    if (v) this.exportDate.set(v);
  }

  downloadSalesExcel(): void {
    const date = this.exportDate();
    const q = date ? `?date=${encodeURIComponent(date)}` : '';
    this.exportBusy.set(true);
    this.http
      .get(`/api/sales/export/day${q}`, { responseType: 'blob', observe: 'response' })
      .subscribe({
        next: async (resp) => {
          const blob = resp.body;
          const ct = (resp.headers.get('Content-Type') ?? '').toLowerCase();
          if (
            blob &&
            blob.size > 0 &&
            ct.includes('application/json')
          ) {
            const msg = await DashboardComponent.messageFromBlob(blob);
            this.toast.error(msg || 'No se pudo generar el Excel');
            this.exportBusy.set(false);
            return;
          }
          if (resp.status !== 200 || !blob || blob.size === 0) {
            const msg = blob ? await DashboardComponent.messageFromBlob(blob) : '';
            this.toast.error(
              msg || 'No se recibió un archivo válido. Comprueba la API y vuelve a intentarlo.'
            );
            this.exportBusy.set(false);
            return;
          }
          let filename = `ventas-${date}.xlsx`;
          const cd = resp.headers.get('Content-Disposition');
          if (cd) {
            const star = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(cd);
            const plain = /filename\s*=\s*"([^"]+)"/i.exec(cd);
            if (star?.[1]) filename = decodeURIComponent(star[1].trim());
            else if (plain?.[1]) filename = plain[1].trim();
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
          this.exportBusy.set(false);
          this.toast.success('Excel descargado correctamente');
        },
        error: async (err: HttpErrorResponse) => {
          this.exportBusy.set(false);
          const msg = await DashboardComponent.messageFromHttpError(err);
          this.toast.error(msg);
        },
      });
  }

  private static async messageFromBlob(blob: Blob): Promise<string> {
    try {
      const text = await blob.text();
      const j = JSON.parse(text) as { message?: string };
      if (j?.message && typeof j.message === 'string') return j.message;
    } catch {
      /* not JSON */
    }
    return '';
  }

  private static async messageFromHttpError(err: HttpErrorResponse): Promise<string> {
    const blob = err.error;
    if (blob instanceof Blob) {
      const fromBlob = await DashboardComponent.messageFromBlob(blob);
      if (fromBlob) return fromBlob;
    }
    if (err.error && typeof err.error === 'object' && 'message' in err.error) {
      const m = (err.error as { message?: string }).message;
      if (typeof m === 'string' && m.length) return m;
    }
    if (err.status === 0) return 'Sin conexión con el servidor. Comprueba que la API esté en marcha.';
    if (err.status === 401) return 'Sesión no válida. Vuelve a iniciar sesión.';
    return 'No se pudo generar el Excel. Inténtalo de nuevo.';
  }
}
