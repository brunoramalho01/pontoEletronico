import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LoginRequest, LoginResponse } from '../models/login.model';

@Injectable({
  providedIn: 'root'
})
export class AutenticacaoService {
  // BehaviorSubject armazena o estado atual do utilizador de forma reativa
  private usuarioAtualSubject: BehaviorSubject<LoginResponse | null>;
  public usuarioAtual$: Observable<LoginResponse | null>;

  // URL base da API
  private apiUrl = '/api/autenticacao';

  constructor(private http: HttpClient) {
    const usuarioSalvo = localStorage.getItem('usuario_logado');

    if (usuarioSalvo) {
      try {
        const usuario = JSON.parse(usuarioSalvo);

        if (this.isTokenValido(usuario.token)) {
          this.usuarioAtualSubject = new BehaviorSubject<LoginResponse | null>(usuario);
        } else {
          localStorage.removeItem('usuario_logado');
          this.usuarioAtualSubject = new BehaviorSubject<LoginResponse | null>(null);
        }
      } catch (error) {
        localStorage.removeItem('usuario_logado');
        this.usuarioAtualSubject = new BehaviorSubject<LoginResponse | null>(null);
      }
    } else {
      this.usuarioAtualSubject = new BehaviorSubject<LoginResponse | null>(null);
    }

    this.usuarioAtual$ = this.usuarioAtualSubject.asObservable();
  }

  private isTokenValido(token: string): boolean {
    if (!token) {
      return false;
    }

    try {
      const payloadBase64 = token.split('.')[1];
      const payloadJson = atob(payloadBase64);
      const payload = JSON.parse(payloadJson);

      if (!payload.exp) {
        return true;
      }

      const agora = Math.floor(Date.now() / 1000);
      return payload.exp > agora;
    } catch (error) {
      return false;
    }
  }

  public get usuarioLogado(): LoginResponse | null {
    const usuario = this.usuarioAtualSubject.value;

    if (usuario && usuario.token) {
      if (!this.isTokenValido(usuario.token)) {
        this.logout();
        return null;
      }
    }

    return usuario;
  }

  login(credenciais: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credenciais).pipe(
      map(usuario => {
        if (usuario && usuario.token) {
          localStorage.setItem('usuario_logado', JSON.stringify(usuario));
          this.usuarioAtualSubject.next(usuario);
        }
        return usuario;
      })
    );
  }

  logout() {
    localStorage.removeItem('usuario_logado');
    this.usuarioAtualSubject.next(null);
  }

  // Decodifica as claims do JWT
  private decodificarToken(token: string): any {
    try {
      const payloadBase64 = token.split('.')[1];
      const payloadJson = atob(payloadBase64);
      return JSON.parse(payloadJson);
    } catch (error) {
      return null;
    }
  }

  // Verifica se o usuário tem uma permissão específica
  public temPermissao(tipoPermissao: string, valorPermissao: string): boolean {
    const usuario = this.usuarioLogado;
    if (!usuario || !usuario.token) {
      return false;
    }

    const payload = this.decodificarToken(usuario.token);
    if (!payload) {
      return false;
    }

    // Verifica se a claim existe e tem o valor esperado
    return payload[tipoPermissao] === valorPermissao;
  }

  // Verifica se o usuário é administrador
  public ehAdministrador(): boolean {
    return this.temPermissao('Perfil', 'Administrador');
  }
}
