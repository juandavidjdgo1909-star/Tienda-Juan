import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent } from '@ng-icons/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, NgIconComponent],
  template: `
    <div class="flex min-h-screen">
      <div
        class="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-gradient-brand p-12 text-white lg:flex xl:p-16"
      >
        <div
          class="pointer-events-none absolute inset-0 opacity-40"
          style="background-image: url(&quot;data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.07'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E&quot;);"
        ></div>
        <div
          class="pointer-events-none absolute -right-20 top-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        ></div>
        <div class="relative z-10">
          <div class="mb-8 flex items-center gap-3">
            <div
              class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-xl ring-1 ring-white/25 backdrop-blur"
            >
              <ng-icon name="heroBuildingStorefront" class="h-8 w-8 text-white" />
            </div>
            <div>
              <p class="font-display text-2xl font-bold tracking-tight">Snack Escuela</p>
              <p class="text-sm text-white/75">Operación impecable en el colegio</p>
            </div>
          </div>
          <h2 class="font-display text-4xl font-bold leading-tight xl:text-5xl">
            Ventas, fiado y caja
            <span class="block bg-gradient-to-r from-amber-200 to-white bg-clip-text text-transparent">
              en un solo lugar.
            </span>
          </h2>
          <p class="mt-6 max-w-md text-base leading-relaxed text-white/80">
            Diseñado para negocios de comida rápida: control de inventario, cobros y reportes con
            estándares profesionales.
          </p>
        </div>
        <div class="relative z-10 flex items-center gap-2 text-sm text-white/70">
          <ng-icon name="heroSparkles" class="h-5 w-5 text-amber-200" />
          Panel en tiempo real · Datos seguros
        </div>
      </div>

      <div
        class="flex w-full flex-1 items-center justify-center bg-mesh-light px-4 py-12 sm:px-8"
      >
        <div class="w-full max-w-md">
          <div class="mb-8 text-center lg:hidden">
            <div
              class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand shadow-glow-sm"
            >
              <ng-icon name="heroBuildingStorefront" class="h-8 w-8 text-white" />
            </div>
            <p class="font-display text-xl font-bold text-slate-900">Snack Escuela</p>
          </div>

          <div
            class="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 p-8 shadow-card backdrop-blur-sm sm:p-10"
          >
            <div
              class="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-400/15 blur-3xl"
            ></div>
            <div class="relative">
              <h1 class="font-display text-2xl font-bold text-slate-900">Bienvenido</h1>
              <p class="mt-1 text-sm text-slate-500">Ingresa para administrar tu negocio</p>

              <form class="mt-8 space-y-5" [formGroup]="form" (ngSubmit)="submit()">
                <label class="block">
                  <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                    >Correo</span
                  >
                  <div class="input-icon-wrap">
                    <span
                      class="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-violet-500"
                    >
                      <ng-icon name="heroEnvelope" class="h-5 w-5" />
                    </span>
                    <input
                      type="email"
                      formControlName="email"
                      autocomplete="username"
                      class="input-field pl-11"
                    />
                  </div>
                </label>
                <label class="block">
                  <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                    >Contraseña</span
                  >
                  <div class="input-icon-wrap">
                    <span
                      class="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-violet-500"
                    >
                      <ng-icon name="heroLockClosed" class="h-5 w-5" />
                    </span>
                    <input
                      type="password"
                      formControlName="password"
                      autocomplete="current-password"
                      class="input-field pl-11"
                    />
                  </div>
                </label>

                @if (error()) {
                  <div
                    class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    role="alert"
                  >
                    <ng-icon name="heroExclamationTriangle" class="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                    {{ error() }}
                  </div>
                }

                <button type="submit" [disabled]="form.invalid || loading()" class="btn-primary w-full py-3">
                  @if (loading()) {
                    <ng-icon name="heroArrowPath" class="h-5 w-5 animate-spin" />
                    Entrando…
                  } @else {
                    Entrar al panel
                    <ng-icon name="heroSparkles" class="h-5 w-5 opacity-90" />
                  }
                </button>
              </form>

              <p class="mt-8 text-center text-xs text-slate-400">
                Cuenta demo:
                <span class="font-medium text-slate-600">admin&#64;escuela.local</span>
                ·
                <span class="font-medium text-slate-600">admin123</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.nonNullable.group({
    email: ['admin@escuela.local', [Validators.required, Validators.email]],
    password: ['admin123', Validators.required],
  });

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigateByUrl('/dashboard'),
      error: (e) => {
        this.error.set(e.error?.message ?? 'No se pudo iniciar sesión');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
