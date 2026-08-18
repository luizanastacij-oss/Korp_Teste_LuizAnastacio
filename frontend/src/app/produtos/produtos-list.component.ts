import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormControl, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject, takeUntil, finalize } from 'rxjs';
import { ProdutoService } from './produto.service';
import { Produto } from './produto.model';

@Component({
  selector: 'app-produtos-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './produtos-list.component.html'
})
export class ProdutosListComponent implements OnInit, OnDestroy {
  private produtoService = inject(ProdutoService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private destroy$ = new Subject<void>();

  produtos: Produto[] = [];
  produtosFiltrados: Produto[] = [];
  colunas = ['codigo', 'descricao', 'saldo'];
  carregando = false;
  salvando = false;

  busca = new FormControl('', { nonNullable: true });

  form = this.fb.nonNullable.group({
    codigo: ['', Validators.required],
    descricao: ['', Validators.required],
    saldo: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    this.carregar();
    this.busca.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(texto => this.filtrar(texto));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregar(): void {
    this.carregando = true;
    this.produtoService.listar()
      .pipe(takeUntil(this.destroy$), finalize(() => this.carregando = false))
      .subscribe({
        next: lista => { this.produtos = lista; this.filtrar(this.busca.value); },
        error: err => this.snackBar.open(err.message ?? 'Erro ao carregar produtos.', 'Fechar', { duration: 5000 })
      });
  }

  filtrar(texto: string): void {
    const termo = texto.trim().toLowerCase();
    this.produtosFiltrados = !termo
      ? this.produtos
      : this.produtos.filter(p =>
          p.codigo.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo));
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.salvando = true;
    this.produtoService.criar(this.form.getRawValue())
      .pipe(takeUntil(this.destroy$), finalize(() => this.salvando = false))
      .subscribe({
        next: () => {
          this.form.reset({ codigo: '', descricao: '', saldo: 0 });
          this.carregar();
          this.snackBar.open('Produto cadastrado com sucesso.', 'OK', { duration: 3000 });
        },
        error: err => this.snackBar.open(err.message ?? 'Erro ao cadastrar produto. Verifique se o código já existe.', 'Fechar', { duration: 6000 })
      });
  }
}