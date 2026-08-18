import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

// Interceptor central: captura erros das duas APIs e normaliza a mensagem
// que chega até os componentes (usa catchError do RxJS).
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError(err => {
      const mensagem = err?.error?.mensagem ?? 'Erro ao comunicar com o servidor.';
      console.error('[API]', mensagem, err);
      return throwError(() => new Error(mensagem));
    })
  );
};
