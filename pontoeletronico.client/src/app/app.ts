import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = 'pontoeletronico.client';
  isLoginPage = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Monitora mudanças de rota para esconder navbar na página de login
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isLoginPage = event.url === '/login';
    });

    // Verifica a rota inicial
    this.isLoginPage = this.router.url === '/login';
  }
}
