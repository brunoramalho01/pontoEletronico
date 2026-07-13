import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AutenticacaoService } from '../services/autenticacao.service';
import { LoginResponse } from '../models/login.model';
import { RegistroPontoResponse } from '../models/ponto.model';

@Component({
  selector: 'app-ponto',
  templateUrl: './ponto.html',
  styleUrls: ['./ponto.css'],
  standalone: false
})
export class PontoComponent implements OnInit {
  usuarioLogado: LoginResponse | null = null;
  pontos: RegistroPontoResponse[] = [];
  carregando = false;
  mensagemSucesso = '';
  mensagemErro = '';

  constructor(
    private autenticacaoService: AutenticacaoService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Obtém o usuário logado no momento da inicialização do componente
    this.usuarioLogado = this.autenticacaoService.usuarioLogado;
    this.carregarMeusPontos();
  }

  // Consome o endpoint GET do backend para listar os pontos
  carregarMeusPontos(): void {
    this.http.get<any[]>('/api/ponto/meus-pontos').subscribe({
      next: (dados) => {
        // Mapeia os dados do backend (PascalCase) para o modelo do frontend (camelCase)
        this.pontos = dados.map(p => ({
          id: p.id || p.Id,
          dataHora: p.dataHora || p.DataHora,
          tipo: p.tipo || p.Tipo,
          ipOrigem: p.ipOrigem || p.IpOrigem
        }));
      },
      error: (err) => {
        this.mensagemErro = 'Não foi possível carregar o histórico de pontos.';
      }
    });
  }

  // Dispara o endpoint POST para registrar um novo ponto
  registrarPonto(tipo: number): void {
    this.carregando = true;
    this.mensagemSucesso = '';
    this.mensagemErro = '';

    this.http.post<any>('/api/ponto/registrar', { tipoRegistro: tipo }).subscribe({
      next: (resposta) => {
        this.carregando = false;
        this.mensagemSucesso = resposta.mensagem || 'Ponto registrado com sucesso!';
        this.carregarMeusPontos(); // Atualiza a tabela imediatamente
      },
      error: (err) => {
        this.carregando = false;
        this.mensagemErro = err.error?.mensagem || 'Erro ao registrar o ponto. Verifique sua autenticação.';
      }
    });
  }

  fazerLogout(): void {
    this.autenticacaoService.logout();
    window.location.reload(); // Recarrega para aplicar a proteção do AuthGuard
  }
}
