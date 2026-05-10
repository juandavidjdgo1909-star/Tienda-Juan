import { Component, inject } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIconComponent],
  template: `
    <div class="flex min-h-screen flex-col bg-mesh-light md:flex-row">
      <aside
        class="sticky top-0 z-40 flex flex-col border-b border-white/5 bg-gradient-sidebar shadow-glow md:w-64 md:shrink-0 md:border-b-0 md:border-r md:border-white/10 md:shadow-none"
      >
        <div
          class="relative overflow-hidden border-b border-white/10 px-4 py-5 md:px-5 md:py-7"
        >
          <div
            class="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-fuchsia-500/20 blur-3xl"
          ></div>
          <div
            class="pointer-events-none absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-violet-500/25 blur-2xl"
          ></div>
          <div class="relative flex items-center gap-3">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand shadow-lg shadow-violet-600/40 ring-2 ring-white/20"
            >
              <ng-icon name="heroBuildingStorefront" class="h-6 w-6 text-white" />
            </div>
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300/90">
                Snack Escuela
              </p>
              <p class="font-display text-lg font-bold leading-tight text-white">Control total</p>
            </div>
          </div>
        </div>

        <nav
          class="flex gap-1 overflow-x-auto px-2 py-3 scrollbar-none md:flex-col md:gap-1.5 md:overflow-visible md:px-3 md:py-4"
          style="-webkit-overflow-scrolling: touch"
        >
          <a
            routerLink="/dashboard"
            routerLinkActive="nav-active"
            [routerLinkActiveOptions]="{ exact: true }"
            class="nav-link group"
          >
            <ng-icon
              name="heroPresentationChartLine"
              class="h-5 w-5 shrink-0 text-violet-300 transition-colors group-[.nav-active]:text-white"
            />
            <span>Panel</span>
          </a>
          <a routerLink="/products" routerLinkActive="nav-active" class="nav-link group">
            <ng-icon
              name="heroCube"
              class="h-5 w-5 shrink-0 text-violet-300 transition-colors group-[.nav-active]:text-white"
            />
            <span>Productos</span>
          </a>
          <a routerLink="/sales" routerLinkActive="nav-active" class="nav-link group">
            <ng-icon
              name="heroShoppingCart"
              class="h-5 w-5 shrink-0 text-violet-300 transition-colors group-[.nav-active]:text-white"
            />
            <span>Ventas</span>
          </a>
          <a routerLink="/customers" routerLinkActive="nav-active" class="nav-link group">
            <ng-icon
              name="heroUsers"
              class="h-5 w-5 shrink-0 text-violet-300 transition-colors group-[.nav-active]:text-white"
            />
            <span>Clientes</span>
          </a>
          <a routerLink="/finance" routerLinkActive="nav-active" class="nav-link group">
            <ng-icon
              name="heroBanknotes"
              class="h-5 w-5 shrink-0 text-violet-300 transition-colors group-[.nav-active]:text-white"
            />
            <span>Finanzas</span>
          </a>
        </nav>

        <div class="mt-auto border-t border-white/10 p-3 md:p-4">
          <button
            type="button"
            (click)="auth.logout()"
            class="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium text-violet-200 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <ng-icon name="heroArrowLeftOnRectangle" class="h-5 w-5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main class="relative min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <div class="animate-fade-up mx-auto max-w-6xl">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: `
    .nav-link {
      @apply flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-violet-200/90 transition-all duration-200 hover:bg-white/5 hover:text-white md:w-full;
    }
    .nav-active {
      @apply bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-900/40 ring-1 ring-white/20;
    }
  `,
})
export class ShellComponent {
  readonly auth = inject(AuthService);
}
