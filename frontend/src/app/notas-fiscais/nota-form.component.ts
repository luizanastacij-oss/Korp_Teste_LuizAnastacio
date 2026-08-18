import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, Subject, switchMap, takeUntil, of, catchError, finalize } from 'rxjs';
import { NotaFiscalService } from './nota-fiscal.service';
import { ProdutoService } from '../produtos/produto.service';
import { Produto } from '../produtos/produto.model';

@Component({
  selector: 'app-nota-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './nota-form.component.html'
})
export class NotaFormComponent implements OnDestroy {
  private fb = inject(FormBuilder);
  private notaService = inject(NotaFiscalService);
  private produtoService = inject(ProdutoService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private destroy$ = new Subject<void>();

  produtos: Produto[] = [];
  carregandoProdutos = false;
  salvando = false;

  // cadastro rápido de produto sem sair da tela
  mostrarNovoProduto = false;
  criandoProduto = false;
  novoProdutoForm = this.fb.nonNullable.group({
    codigo: ['', Validators.required],
    descricao: ['', Validators.required],
    saldo: [0, [Validators.required, Validators.min(0)]]
  });

  form = this.fb.group({
    itens: this.fb.array([this.novoItem()])
  });

  get itens() {
    return this.form.get('itens') as import('@angular/forms').FormArray;
  }

  constructor() {
    this.carregarProdutos();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarProdutos(): void {
    this.carregandoProdutos = true;
    of(null).pipe(
      debounceTime(0),
      switchMap(() => this.produtoService.listar()),
      catchError(() => {
        this.snackBar.open('Não foi possível carregar os produtos.', 'Fechar', { duration: 5000 });
        return of([] as Produto[]);
      }),
      finalize(() => this.carregandoProdutos = false),
      takeUntil(this.destroy$)
    ).subscribe(lista => this.produtos = lista);
  }

  novoItem() {
    return this.fb.group({
      produtoId: [null, Validators.required],
      quantidade: [1, [Validators.required, Validators.min(1)]]
    });
  }

  adicionarItem(): void {
    this.itens.push(this.novoItem());
  }

  removerItem(index: number): void {
    this.itens.removeAt(index);
  }

  // ---- cadastro rápido de produto ----
  abrirNovoProduto(): void {
    this.mostrarNovoProduto = true;
  }

  cancelarNovoProduto(): void {
    this.mostrarNovoProduto = false;
    this.novoProdutoForm.reset({ codigo: '', descricao: '', saldo: 0 });
  }

  salvarNovoProduto(): void {
    if (this.novoProdutoForm.invalid) return;
    this.criandoProduto = true;
    this.produtoService.criar(this.novoProdutoForm.getRawValue())
      .pipe(takeUntil(this.destroy$), finalize(() => this.criandoProduto = false))
      .subscribe({
        next: (produtoCriado) => {
          this.snackBar.open('Produto cadastrado.', 'OK', { duration: 3000 });
          this.cancelarNovoProduto();
          this.carregarProdutos();
          // pré-seleciona o produto recém-criado no último item do formulário
          const ultimoItem = this.itens.at(this.itens.length - 1);
          ultimoItem?.get('produtoId')?.setValue(produtoCriado.id);
        },
        error: err => this.snackBar.open(err.message ?? 'Erro ao cadastrar produto. Verifique se o código já existe.', 'Fechar', { duration: 6000 })
      });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.salvando = true;
    this.notaService.criar(this.form.getRawValue().itens as any)
      .pipe(takeUntil(this.destroy$), finalize(() => this.salvando = false))
      .subscribe({
        next: () => this.router.navigate(['/notas-fiscais']),
        error: err => this.snackBar.open(err.message ?? 'Erro ao salvar a nota fiscal.', 'Fechar', { duration: 6000 })
      });
  }
}