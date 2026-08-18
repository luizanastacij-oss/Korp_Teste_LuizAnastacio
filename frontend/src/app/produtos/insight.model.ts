export interface Insight {
  produtoId: number;
  codigo: string;
  mensagem: string;
  nivel: 'alerta' | 'info';
}