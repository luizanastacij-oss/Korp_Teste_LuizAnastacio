import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject, takeUntil, finalize } from 'rxjs';
import { NotaFiscalService } from './nota-fiscal.service';
import { NotaFiscal } from './nota-fiscal.model';

@Component({
  selector: 'app-notas-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule, MatChipsModule, MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule],
  templateUrl: './notas-list.component.html'
})
export class NotasListComponent implements OnInit, OnDestroy {
  private service = inject(NotaFiscalService);
  private snackBar = inject(MatSnackBar);
  private destroy$ = new Subject<void>();

  notas: NotaFiscal[] = [];
  notasFiltradas: NotaFiscal[] = [];
  colunas = ['numero', 'status', 'itens', 'acao'];
  imprimindoId: number | null = null;
  carregando = false;

  filtroStatus = new FormControl<'todas' | 'Aberta' | 'Fechada'>('todas', { nonNullable: true });

  ngOnInit(): void {
    this.carregar();
    this.filtroStatus.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.aplicarFiltro());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregar(): void {
    this.carregando = true;
    this.service.listar()
      .pipe(takeUntil(this.destroy$), finalize(() => this.carregando = false))
      .subscribe({
        next: lista => { this.notas = lista; this.aplicarFiltro(); },
        error: err => this.snackBar.open(err.message ?? 'Erro ao carregar notas fiscais.', 'Fechar', { duration: 5000 })
      });
  }

  aplicarFiltro(): void {
    const status = this.filtroStatus.value;
    this.notasFiltradas = status === 'todas' ? this.notas : this.notas.filter(n => n.status === status);
  }

  imprimir(nota: NotaFiscal): void {
    if (nota.status !== 'Aberta') return;

    this.imprimindoId = nota.id;
    this.service.imprimir(nota.id)
      .pipe(takeUntil(this.destroy$), finalize(() => this.imprimindoId = null))
      .subscribe({
        next: () => { this.snackBar.open('Nota impressa com sucesso.', 'OK', { duration: 3000 }); this.carregar(); },
        error: (err) => this.snackBar.open(err.message, 'Fechar', { duration: 5000 })
      });
  }
}