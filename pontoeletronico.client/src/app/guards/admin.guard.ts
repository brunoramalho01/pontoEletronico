import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AutenticacaoService } from '../services/autenticacao.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(
    private router: Router,
    private autenticacaoService: AutenticacaoService
  ) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const usuarioLogado = this.autenticacaoService.usuarioLogado;

    if (usuarioLogado && this.autenticacaoService.ehAdministrador()) {
      return true;
    }

    this.router.navigate(['/registro-ponto']);
    return false;
  }
}
