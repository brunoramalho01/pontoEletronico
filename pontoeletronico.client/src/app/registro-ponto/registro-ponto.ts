import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AutenticacaoService } from '../services/autenticacao.service';
import { LoginResponse } from '../models/login.model';

interface ProximoTipoResponse {
  proximoTipo: number;
  proximoTipoDescricao: string;
  ultimoRegistro: {
    tipo: string;
    horario: string | null;
  };
}

@Component({
  selector: 'app-registro-ponto',
  templateUrl: './registro-ponto.html',
  styleUrls: ['./registro-ponto.css'],
  standalone: false
})
export class RegistroPontoComponent implements OnInit, OnDestroy {
  usuarioLogado: LoginResponse | null = null;
  carregando = false;
  carregandoInfo = false;
  mensagemSucesso = '';
  mensagemErro = '';
  dataHoraAtual = '';
  proximoTipo: ProximoTipoResponse | null = null;
  intervalId: any;

  constructor(
    private autenticacaoService: AutenticacaoService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.usuarioLogado = this.autenticacaoService.usuarioLogado;
    this.atualizarHorario();
    this.carregarProximoTipo();

    this.intervalId = setInterval(() => this.atualizarHorario(), 1000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  atualizarHorario(): void {
    const agora = new Date();
    this.dataHoraAtual = agora.toLocaleString('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'medium'
    });
  }

  carregarProximoTipo(): void {
    this.carregandoInfo = true;

    this.http.get<ProximoTipoResponse>('/api/ponto/proximo-tipo').subscribe({
      next: (dados) => {
        this.proximoTipo = dados;
        this.carregandoInfo = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.carregandoInfo = false;
        this.mensagemErro = 'Erro ao carregar informações do próximo registro.';
      }
    });
  }

  registrarPonto(): void {
    this.carregando = true;
    this.mensagemSucesso = '';
    this.mensagemErro = '';

    this.http.post<any>('/api/ponto/registrar-automatico', {}).subscribe({
      next: (resposta) => {
        this.carregando = false;
        this.mensagemSucesso = resposta.mensagem || 'Ponto registrado com sucesso!';

        // Atualiza as informações do próximo tipo
        this.carregarProximoTipo();

        // Limpa a mensagem após 5 segundos
        setTimeout(() => {
          this.mensagemSucesso = '';
        }, 5000);
      },
      error: (err) => {
        this.carregando = false;
        this.mensagemErro = err.error?.mensagem || 'Erro ao registrar o ponto. Verifique sua autenticação.';
        setTimeout(() => {
          this.mensagemErro = '';
        }, 5000);
      }
    });
  }
}
