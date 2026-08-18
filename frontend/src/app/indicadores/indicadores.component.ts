import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin, Subject, takeUntil, finalize, of, catchError } from 'rxjs';
import { ProdutoService } from '../produtos/produto.service';
import { NotaFiscalService } from '../notas-fiscais/nota-fiscal.service';
import { Produto } from '../produtos/produto.model';
import { Insight } from '../produtos/insight.model';

interface ProdutoBarra extends Produto {
  percentual: number;
}

@Component({
  selector: 'app-indicadores',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  templateUrl: './indicadores.component.html'
})
export class IndicadoresComponent implements OnInit, OnDestroy {
  private produtoService = inject(ProdutoService);
  private notaService = inject(NotaFiscalService);
  private destroy$ = new Subject<void>();

  carregando = false;

  totalProdutos = 0;
  saldoTotal = 0;
  totalNotas = 0;
  notasAbertas = 0;
  notasFechadas = 0;
  topProdutos: ProdutoBarra[] = [];
  donutBackground = '';
  insights: Insight[] = [];

  ngOnInit(): void {
    this.carregar();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregar(): void {
    this.carregando = true;
    forkJoin({
      produtos: this.produtoService.listar(),
      notas: this.notaService.listar(),
      insights: this.produtoService.insights().pipe(catchError(() => of([] as Insight[])))
    })
      .pipe(takeUntil(this.destroy$), finalize(() => this.carregando = false))
      .subscribe(({ produtos, notas, insights }) => {
        this.totalProdutos = produtos.length;
        this.saldoTotal = produtos.reduce((soma, p) => soma + p.saldo, 0);

        this.totalNotas = notas.length;
        this.notasAbertas = notas.filter(n => n.status === 'Aberta').length;
        this.notasFechadas = notas.filter(n => n.status === 'Fechada').length;

        const maiorSaldo = Math.max(1, ...produtos.map(p => p.saldo));
        this.topProdutos = [...produtos]
          .sort((a, b) => b.saldo - a.saldo)
          .slice(0, 6)
          .map(p => ({ ...p, percentual: Math.round((p.saldo / maiorSaldo) * 100) }));

        const pctAbertas = this.totalNotas ? Math.round((this.notasAbertas / this.totalNotas) * 100) : 0;
        this.donutBackground =
          `conic-gradient(#2f6bed 0% ${pctAbertas}%, #cbd5e8 ${pctAbertas}% 100%)`;

        this.insights = insights;
      });
  }
}
