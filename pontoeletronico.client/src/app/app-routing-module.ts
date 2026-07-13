import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { RegistroPontoComponent } from './registro-ponto/registro-ponto';
import { ConsultaPontosComponent } from './consulta-pontos/consulta-pontos';
import { CriarUsuarioComponent } from './criar-usuario/criar-usuario';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

const routes: Routes = [
  // Rota pública de autenticação
  { path: 'login', component: LoginComponent },

  // Rotas protegidas por autenticação
  { path: 'registro-ponto', component: RegistroPontoComponent, canActivate: [AuthGuard] },
  { path: 'consulta-pontos', component: ConsultaPontosComponent, canActivate: [AuthGuard] },

  // Rota administrativa (somente para administradores)
  { path: 'admin/criar-usuario', component: CriarUsuarioComponent, canActivate: [AuthGuard, AdminGuard] },

  // Redirecionamentos
  { path: '', redirectTo: '/registro-ponto', pathMatch: 'full' },
  { path: '**', redirectTo: '/registro-ponto' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
