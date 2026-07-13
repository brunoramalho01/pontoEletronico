import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { JwtInterceptor } from './helpers/jwt.interceptor';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { LoginComponent } from './login/login';
import { PontoComponent } from './ponto/ponto';
import { NavbarComponent } from './navbar/navbar';
import { RegistroPontoComponent } from './registro-ponto/registro-ponto';
import { ConsultaPontosComponent } from './consulta-pontos/consulta-pontos';
import { CriarUsuarioComponent } from './criar-usuario/criar-usuario';

@NgModule({
  declarations: [
    App,
    LoginComponent,
    PontoComponent,
    NavbarComponent,
    RegistroPontoComponent,
    ConsultaPontosComponent,
    CriarUsuarioComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    AppRoutingModule,
    MatIconModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
  ],
  bootstrap: [App],
})
export class AppModule {}
