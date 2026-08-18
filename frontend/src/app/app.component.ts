import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { interval, startWith, switchMap, of, catchError, map, Subject, takeUntil } from 'rxjs';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">Korp · Sistema NF</div>
        <nav class="sidebar-nav">
          <a routerLink="/notas-fiscais" routerLinkActive="active">🧾 Notas Fiscais</a>
          <a routerLink="/produtos" routerLinkActive="active">📦 Produtos</a>
          <a routerLink="/indicadores" routerLinkActive="active" class="highlight">📊 Indicadores</a>
        </nav>

        <div class="sidebar-status">
          <div class="status-item">
            <span class="status-dot" [class.online]="estoqueOnline" [class.offline]="!estoqueOnline"></span>
            Estoque
          </div>
          <div class="status-item">
            <span class="status-dot" [class.online]="faturamentoOnline" [class.offline]="!faturamentoOnline"></span>
            Faturamento
          </div>
        </div>
      </aside>
      <main class="app-main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-shell { display: flex; min-height: 100vh; }
    .sidebar {
      width: 220px;
      flex-shrink: 0;
      background: #1d3557;
      display: flex;
      flex-direction: column;
      padding: 20px 14px;
    }
    .sidebar-brand {
      color: #fff;
      font-weight: 600;
      font-size: 16px;
      margin-bottom: 24px;
      padding: 0 6px;
    }
    .sidebar-nav { display: flex; flex-direction: column; gap: 4px; }
    .sidebar-nav a {
      color: #c9d5e8;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      padding: 10px 12px;
      border-radius: 8px;
      transition: background 0.15s, color 0.15s;
    }
    .sidebar-nav a:hover { background: rgba(255,255,255,0.08); color: #fff; }
    .sidebar-nav a.active { background: #2f6bed; color: #fff; }
    .sidebar-nav a.highlight { margin-top: 8px; background: #ffb703; color: #1c2333; }
    .sidebar-nav a.highlight:hover { background: #ffc93a; }
    .sidebar-nav a.highlight.active { background: #fb8500; color: #fff; }
    .app-main { flex: 1; min-width: 0; background: #f4f6fb; }

    .sidebar-status {
      margin-top: auto;
      border-top: 1px solid rgba(255,255,255,0.12);
      padding-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #c9d5e8;
    }
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #6b7690;
      flex-shrink: 0;
    }
    .status-dot.online { background: #35c98f; box-shadow: 0 0 0 3px rgba(53,201,143,0.2); }
    .status-dot.offline { background: #e5484d; box-shadow: 0 0 0 3px rgba(229,72,77,0.2); }

    @media (max-width: 720px) {
      .app-shell { flex-direction: column; }
      .sidebar { width: 100%; flex-direction: row; align-items: center; padding: 10px 14px; gap: 16px; flex-wrap: wrap; }
      .sidebar-brand { margin-bottom: 0; white-space: nowrap; }
      .sidebar-nav { flex-direction: row; flex: 1; overflow-x: auto; }
      .sidebar-nav a { white-space: nowrap; }
      .sidebar-status { margin-top: 0; border-top: none; flex-direction: row; gap: 14px; padding-top: 0; }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private destroy$ = new Subject<void>();

  estoqueOnline = true;
  faturamentoOnline = true;

  ngOnInit(): void {
    this.monitorar(`${environment.estoqueApiUrl}/produtos`, online => this.estoqueOnline = online);
    this.monitorar(`${environment.faturamentoApiUrl}/notasfiscais`, online => this.faturamentoOnline = online);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private monitorar(url: string, callback: (online: boolean) => void): void {
    interval(15000).pipe(
      startWith(0),
      switchMap(() => this.http.get(url).pipe(
        map(() => true),
        catchError(() => of(false))
      )),
      takeUntil(this.destroy$)
    ).subscribe(callback);
  }
}