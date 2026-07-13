import { Component, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface CriarUsuarioRequest {
  nome: string;
  email: string;
  senha: string;
  cargo: string;
}

@Component({
  selector: 'app-criar-usuario',
  templateUrl: './criar-usuario.html',
  styleUrls: ['./criar-usuario.css'],
  standalone: false
})
export class CriarUsuarioComponent {
  usuario: CriarUsuarioRequest = {
    nome: '',
    email: '',
    senha: '',
    cargo: ''
  };

  carregando = false;
  mensagemSucesso = '';
  mensagemErro = '';
  mostrarSenha = false;

  cargosDisponiveis = [
    'Administrador',
    'Gerente',
    'Funcionário',
    'Estagiário'
  ];

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  onSubmit(): void {
    // Validações básicas
    if (!this.usuario.nome || !this.usuario.email || !this.usuario.senha || !this.usuario.cargo) {
      this.mensagemErro = 'Preencha todos os campos.';
      return;
    }

    if (this.usuario.senha.length < 6) {
      this.mensagemErro = 'A senha deve ter no mínimo 6 caracteres.';
      return;
    }

    if (!this.validarEmail(this.usuario.email)) {
      this.mensagemErro = 'E-mail inválido.';
      return;
    }

    this.carregando = true;
    this.mensagemSucesso = '';
    this.mensagemErro = '';

    this.http.post<any>('/api/autenticacao/cadastrar', this.usuario).subscribe({
      next: (resposta) => {
        this.carregando = false;
        this.mensagemSucesso = resposta.mensagem || 'Usuário criado com sucesso!';
        this.cdr.detectChanges();

        this.usuario = {
          nome: '',
          email: '',
          senha: '',
          cargo: ''
        };

        setTimeout(() => {
          this.mensagemSucesso = '';
          this.cdr.detectChanges();
        }, 5000);
      },
      error: (err) => {
        this.carregando = false;

        if (err.status === 403) {
          this.mensagemErro = 'Acesso negado. Você não tem permissão para criar usuários.';
        } else if (err.status === 400) {
          this.mensagemErro = err.error?.mensagem || 'Erro de validação. Verifique os dados.';
        } else if (err.status === 0) {
          this.mensagemErro = 'Erro de conexão com o servidor. Tente novamente.';
        } else {
          this.mensagemErro = err.error?.mensagem || 'Erro ao criar usuário. Tente novamente.';
        }

        this.cdr.detectChanges();

        setTimeout(() => {
          this.mensagemErro = '';
          this.cdr.detectChanges();
        }, 5000);
      }
    });
  }

  validarEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  toggleMostrarSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }
}
