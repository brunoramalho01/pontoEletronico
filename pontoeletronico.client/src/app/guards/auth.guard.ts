import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AutenticacaoService } from '../services/autenticacao.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(
    private router: Router,
    private autenticacaoService: AutenticacaoService
  ) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const usuarioLogado = this.autenticacaoService.usuarioLogado;

    if (usuarioLogado) {
      // Usuário autenticado, permite o acesso à rota
      return true;
    }

    // Não está logado: Redireciona para a tela de login salvando a URL que ele tentou acessar
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}
