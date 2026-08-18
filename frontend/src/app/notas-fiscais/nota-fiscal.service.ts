import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NotaFiscal, ItemNotaFiscal } from './nota-fiscal.model';

@Injectable({ providedIn: 'root' })
export class NotaFiscalService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.faturamentoApiUrl}/notasfiscais`;

  listar(): Observable<NotaFiscal[]> {
    return this.http.get<NotaFiscal[]>(this.baseUrl);
  }

  criar(itens: ItemNotaFiscal[]): Observable<NotaFiscal> {
    return this.http.post<NotaFiscal>(this.baseUrl, itens);
  }

  imprimir(id: number): Observable<NotaFiscal> {
    const chave = crypto.randomUUID();
    const headers = new HttpHeaders({ 'Idempotency-Key': chave });
    return this.http.post<NotaFiscal>(`${this.baseUrl}/${id}/imprimir`, {}, { headers });
  }
}