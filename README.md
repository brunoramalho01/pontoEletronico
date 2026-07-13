# 🕒 Sistema de Ponto Eletrônico

Sistema full-stack de controle de ponto eletrônico desenvolvido com **ASP.NET Core 6** e **Angular 22**, demonstrando integração moderna entre backend e frontend, autenticação JWT, controle de acesso baseado em permissões e gerenciamento de registros de ponto.

---

## 🏗️ Arquitetura do Projeto

### **Stack Tecnológico**
- **Backend:** ASP.NET Core 6 Web API
- **Frontend:** Angular 22 (Standalone Components)
- **Banco de Dados:** SQL Server
- **Autenticação:** JWT (JSON Web Tokens)
- **ORM:** Entity Framework Core 6.0.36
- **Segurança:** BCrypt.Net-Next para hash de senhas

### **Estrutura de Pastas**
```
pontoEletronico/
├── pontoEletronico.Server/      # API Backend (.NET 6)
│   ├── Controllers/              # Endpoints da API
│   ├── Data/                     # DbContext e Migrations
│   ├── Models/                   # Entidades do banco
│   ├── DTOs/                     # Data Transfer Objects
│   ├── Services/                 # Serviços (Criptografia, etc.)
│   └── appsettings.json          # Configurações e Connection String
│
├── pontoeletronico.client/      # Aplicação Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/            # Tela de login
│   │   │   ├── registro-ponto/   # Registrar entrada/saída
│   │   │   ├── consulta-pontos/  # Consultar histórico
│   │   │   ├── criar-usuario/    # Admin - criar usuários
│   │   │   ├── navbar/           # Menu de navegação
│   │   │   ├── services/         # Serviços HTTP
│   │   │   └── guards/           # Proteção de rotas
│   │   └── proxy.conf.js         # Proxy para desenvolvimento
│
└── README.md                     # Este arquivo
```

---

## 🗄️ Modelagem do Banco de Dados

O projeto utiliza **Code-First** com EF Core. As seguintes tabelas são criadas automaticamente:

### **FUNCIONARIOS**
Armazena dados cadastrais e credenciais (hash BCrypt).

| Coluna      | Tipo         | Descrição                          |
|-------------|--------------|------------------------------------|
| Id          | INT (PK)     | Identificador único                |
| Nome        | NVARCHAR(100)| Nome completo                      |
| Email       | NVARCHAR(100)| E-mail (usado para login)          |
| SenhaHash   | NVARCHAR(255)| Hash BCrypt da senha               |
| Cargo       | NVARCHAR(50) | Cargo do funcionário               |
| Ativo       | BIT          | Status ativo/inativo               |

### **REGISTROS_PONTO**
Monitora entradas e saídas com auditoria de IP.

| Coluna            | Tipo         | Descrição                          |
|-------------------|--------------|------------------------------------|
| Id                | INT (PK)     | Identificador único                |
| FuncionarioId     | INT (FK)     | Vínculo com FUNCIONARIOS           |
| DataHoraRegistro  | DATETIME2    | Data/hora do registro              |
| TipoRegistro      | INT          | 0=Entrada, 1=Saída                 |
| IpOrigem          | NVARCHAR(50) | IP de origem da requisição         |

### **PERMISSOES_ACESSO**
Controla permissões granulares por usuário (usado para JWT claims).

| Coluna          | Tipo         | Descrição                          |
|-----------------|--------------|------------------------------------|
| Id              | INT (PK)     | Identificador único                |
| FuncionarioId   | INT (FK)     | Vínculo com FUNCIONARIOS           |
| TipoPermissao   | NVARCHAR(50) | Tipo (ex: "Perfil")                |
| ValorPermissao  | NVARCHAR(50) | Valor (ex: "Administrador")        |

---

## 🚀 Como Executar o Projeto

### **Pré-requisitos**

- **Visual Studio 2022** ou **VS Code**
- **.NET 6 SDK** ([Download](https://dotnet.microsoft.com/download/dotnet/6.0))
- **Node.js 18+** e **npm** ([Download](https://nodejs.org/))
- **SQL Server** (LocalDB, Express ou Developer)
- **Angular CLI 22** (instalado globalmente via `npm install -g @angular/cli`)

---

### **📦 Passo 1: Clonar e Restaurar Dependências**

```bash
# Clone o repositório
git clone https://github.com/brunoramalho01/pontoEletronico.git
cd pontoEletronico

# Restaurar pacotes do backend
cd pontoEletronico.Server
dotnet restore

# Restaurar pacotes do frontend
cd ../pontoeletronico.client
npm install
```

---

### **🗄️ Passo 2: Configurar o Banco de Dados**

#### **2.1 Editar a Connection String**
Abra `pontoEletronico.Server/appsettings.json` e ajuste a connection string:

```json
{
  "ConnectionStrings": {
	"DefaultConnection": "Server=localhost;Database=PontoEletronicoDB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

> **💡 Dica:** Para SQL Server Express, use `Server=localhost\\SQLEXPRESS`

#### **2.2 Aplicar Migrations e Seed Data**

**Usando Visual Studio 2022:**
1. Abra o **Console do Gerenciador de Pacotes**:  
   `Ferramentas` → `Gerenciador de Pacotes do NuGet` → `Console do Gerenciador de Pacotes`
2. Certifique-se de que `pontoEletronico.Server` está selecionado como **Projeto Padrão**
3. Execute:

```powershell
# Criar a estrutura inicial do banco com seed data (dados de inicializacao)
Add-Migration CriacaoEstruturaInicialPura
Update-Database

# (OPCIONAL) Adicionar índices de performance
Add-Migration AdicionarIndicesRegistroPonto
Update-Database
```

**Usando VS Code ou terminal:**

```bash
cd pontoEletronico.Server

# Aplicar migrations
dotnet ef migrations add CriacaoEstruturaInicialPura
dotnet ef database update

# (OPCIONAL) Índices de performance
dotnet ef migrations add AdicionarIndicesRegistroPonto
dotnet ef database update
```

---

### **▶️ Passo 3: Executar a Aplicação**

#### **Opção A: Visual Studio 2022 (Recomendado)**

1. Abra `pontoEletronico.sln` no Visual Studio
2. Configure **múltiplos projetos de inicialização**:
   - Clique com o botão direito na solução → `Propriedades`
   - Selecione `Vários Projetos de Inicialização`
   - Marque **AMBOS** os projetos como `Iniciar`:
	 - `pontoEletronico.Server`
	 - `pontoeletronico.client`
3. Pressione **F5** ou clique em `Iniciar`

A aplicação abrirá automaticamente no navegador em `https://localhost:4200`

#### **Opção B: Terminal (VS Code)**

**Terminal 1 - Backend:**
```bash
cd pontoEletronico.Server
dotnet run
```
O backend iniciará em `https://localhost:7047`

**Terminal 2 - Frontend:**
```bash
cd pontoeletronico.client
npm start
```
O frontend iniciará em `https://localhost:4200`

---

## 🔐 Credenciais de Acesso

### **Usuário Administrador (Seed Data)**
As credenciais abaixo são criadas automaticamente no primeiro `Update-Database`:

- **E-mail:** `administrador@teste.com`
- **Senha:** `Senha123!`
- **Perfil:** Administrador (acesso total)

### **Usuário Funcionário Exemplo (Seed Data)**
- **E-mail:** `joao.silva@teste.com`
- **Senha:** `senha123`
- **Perfil:** Funcionário (acesso limitado)

---

## 📱 Funcionalidades

### **Para Todos os Usuários:**
✅ Login com autenticação JWT  
✅ Registrar ponto (entrada/saída automática)  
✅ Consultar histórico de pontos  
✅ Logout seguro  

### **Apenas Administradores:**
✅ Criar novos usuários  
✅ Definir cargos e perfis  

---

## 🛠️ Tecnologias e Pacotes

### **Backend (ASP.NET Core 6)**
```xml
<PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="6.0.36" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="6.0.36" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="6.0.36" />
<PackageReference Include="BCrypt.Net-Next" Version="4.0.3" />
```

### **Frontend (Angular 22)**
```json
{
  "@angular/core": "^22.0.0",
  "@angular/material": "^22.0.4",
  "@angular/router": "^22.0.0",
  "rxjs": "^7.8.0"
}
```

---

## 🏆 Destaques Técnicos

- **Autenticação JWT** com claims customizados para permissões
- **Code-First Migrations** com seed data integrado
- **Guards do Angular** para proteção de rotas (AuthGuard, AdminGuard)
- **Detecção de tipo de registro** automática (entrada/saída)
- **Feedback visual** com Angular Material
- **Índices de performance** no banco de dados
- **Change Detection** otimizado para UX responsiva
- **Validações robustas** frontend e backend
- **Tratamento de erros** com mensagens amigáveis

---

## 📝 Comandos Úteis

### **Backend**
```bash
# Rodar testes
dotnet test

# Criar nova migration
dotnet ef migrations add NomeDaMigracao

# Reverter migration
dotnet ef database update NomeDaMigracaoAnterior

# Limpar e recompilar
dotnet clean && dotnet build
```

### **Frontend**
```bash
# Desenvolvimento
npm start

# Build de produção
npm run build

# Testes
npm test

# Lint
npm run lint
```

---

## 🐛 Troubleshooting

### **Erro: "Login failed for user"**
- Verifique se o SQL Server está rodando
- Confirme a connection string no `appsettings.json`
- Teste a conexão com SQL Server Management Studio

### **Erro: "The term 'Add-Migration' is not recognized"**
- Instale o EF Core Tools: `dotnet tool install --global dotnet-ef`
- Ou use o Console do Gerenciador de Pacotes no Visual Studio

### **Porta 4200 já em uso**
```bash
# Matar processos na porta 4200
npx kill-port 4200
```

### **CORS Error no navegador**
- Verifique se o backend está rodando em `https://localhost:7047`
- Confirme o `proxy.conf.js` no projeto Angular

---

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais e de portfólio.

---

## 👨‍💻 Autor

Desenvolvido como parte de um teste técnico para a vaga de **Desenvolvedor Full Stack Júnior**.

---

**🎯 Enjoy coding!**
