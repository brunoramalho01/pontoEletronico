import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacaoService } from '../services/autenticacao.service';
import { LoginResponse } from '../models/login.model';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
  standalone: false
})
export class NavbarComponent implements OnInit {
  usuarioLogado: LoginResponse | null = null;
  menuAberto = false;
  ehAdmin = false;

  constructor(
    private autenticacaoService: AutenticacaoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.usuarioLogado = this.autenticacaoService.usuarioLogado;
    this.ehAdmin = this.autenticacaoService.ehAdministrador();
  }

  toggleMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu(): void {
    this.menuAberto = false;
  }

  logout(): void {
    this.autenticacaoService.logout();
    this.router.navigate(['/login']);
  }
}
