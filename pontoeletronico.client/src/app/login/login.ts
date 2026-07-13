import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacaoService } from '../services/autenticacao.service';
import { LoginRequest } from '../models/login.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: false
})
export class LoginComponent implements OnInit {
  // Modelo acoplado ao formulário HTML
  credenciais: LoginRequest = {
    email: '',
    senha: ''
  };

  carregando = false;
  mensagemErro = '';

  constructor(
    private autenticacaoService: AutenticacaoService,
    private router: Router
  ) {
    // Se o usuário já estiver logado, redireciona direto para a página interna
    const usuarioLogado = this.autenticacaoService.usuarioLogado;
    if (usuarioLogado) {
      this.router.navigate(['/registro-ponto']);
    }
  }

  ngOnInit(): void { }

  onSubmit(): void {
    // Validação básica de campos vazios
    if (!this.credenciais.email || !this.credenciais.senha) {
      this.mensagemErro = 'Preencha todos os campos.';
      return;
    }

    this.carregando = true;
    this.mensagemErro = '';

    this.autenticacaoService.login(this.credenciais).subscribe({
      next: (resposta) => {
        this.router.navigate(['/registro-ponto']);
      },
      error: (err) => {
        this.carregando = false;
        if (err.error && err.error.mensagem) {
          this.mensagemErro = err.error.mensagem;
        } else {
          this.mensagemErro = 'Ocorreu um erro ao tentar realizar o login.';
        }
      }
    });
  }
}
