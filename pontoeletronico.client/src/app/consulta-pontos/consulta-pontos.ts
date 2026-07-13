import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RegistroPontoResponse } from '../models/ponto.model';

@Component({
  selector: 'app-consulta-pontos',
  templateUrl: './consulta-pontos.html',
  styleUrls: ['./consulta-pontos.css'],
  standalone: false
})
export class ConsultaPontosComponent implements OnInit {
  pontos: RegistroPontoResponse[] = [];
  carregando = false;
  mensagemErro = '';
  filtroTipo = 'todos';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarMeusPontos();
  }

  carregarMeusPontos(): void {
    this.carregando = true;
    this.mensagemErro = '';

    this.http.get<any[]>('/api/ponto/meus-pontos').subscribe({
      next: (dados) => {
        if (!dados) {
          this.pontos = [];
          this.carregando = false;
          return;
        }

        this.pontos = dados.map(p => ({
          id: p.id || p.Id,
          dataHora: p.dataHora || p.DataHora,
          tipo: p.tipo || p.Tipo,
          ipOrigem: p.ipOrigem || p.IpOrigem
        }));

        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensagemErro = err.error?.mensagem || 'Não foi possível carregar o histórico de pontos. Verifique sua autenticação.';
        this.carregando = false;
        this.pontos = [];
      }
    });
  }

  get pontosFiltrados(): RegistroPontoResponse[] {
    if (this.filtroTipo === 'todos') {
      return this.pontos;
    }

    const tipoFiltro = this.filtroTipo === 'entrada' ? 'Entrada' : 'Saída';
    return this.pontos.filter(p => p.tipo === tipoFiltro);
  }

  countByType(tipo: string): number {
    return this.pontos.filter(p => p.tipo === tipo).length;
  }

  setFiltro(tipo: string): void {
    this.filtroTipo = tipo;
  }
}
