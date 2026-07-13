import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AutenticacaoService } from '../services/autenticacao.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor(private autenticacaoService: AutenticacaoService) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const usuarioLogado = this.autenticacaoService.usuarioLogado;
    const estaLogado = usuarioLogado && usuarioLogado.token;

    if (estaLogado) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${usuarioLogado.token}`
        }
      });
    }

    return next.handle(request);
  }
}
