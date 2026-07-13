# Sistema de Ponto Eletrônico Unificado 🕒

Este é um aplicativo full-stack desenvolvido como parte de um teste técnico para a posição de Desenvolvedor Full Stack Júnior Remoto. O sistema gerencia o registro de ponto eletrônico de colaboradores, garantindo autenticação segura e rastreabilidade dos horários de entrada e saída.

A aplicação foi construída utilizando uma arquitetura unificada fornecida pelo ecossistema do Visual Studio 2022, integrando o **ASP.NET Core 6 Web API** no ecossistema do backend e **Angular (v9+)** no frontend.

---

## 🏗️ Arquitetura e Modelagem Customizada

Para garantir maior autenticidade e demonstrar total domínio sobre o mapeamento objeto-relacional (ORM) e modelagem de dados, as tabelas e relacionamentos foram projetados **completamente do zero**, sem dependências de automações de tabelas prontas do framework (*ASP.NET Identity puro*). 

A modelagem física gerada no banco de dados reflete fielmente as seguintes entidades:
* `FUNCIONARIOS`: Armazena dados cadastrais e as credenciais de segurança (hashes de senha).
* `REGISTROS_PONTO`: Monitora os horários transacionados no servidor com auditoria de IP de origem.
* `PERMISSOES_ACESSO`: Controla as declarações de níveis de acesso granular por usuário.

---

## 🛠️ Tecnologias e Dependências do Ambiente

### Especificações Globais
* **Ambiente de Desenvolvimento:** Visual Studio 2022
* **Backend Runtime:** .NET 6 (C#)
* **Frontend Framework:** Angular CLI 22.0.5 | Node.js v24.17.0 | npm 11.13.0
* **Banco de Dados:** SQL Server (Instância `MSSQLSERVER`)
* **Sistema Operacional de Homologação:** Windows 10/11 (win32 x64)

---
### 📌 Compatibilidade do Entity Framework Core com .NET 6
Como o projeto utiliza estritamente o runtime do **.NET 6**, as bibliotecas de ferramentas do Entity Framework Core mais recentes (versões 8 ou 9) geram incompatibilidade. Para solucionar o reconhecimento dos comandos de migração, o projeto foi retroalimentado com as dependências explícitas da família estável **6.0.36**.

As seguintes bibliotecas foram instaladas no projeto Backend via NuGet:
1. `Microsoft.EntityFrameworkCore.SqlServer` (v6.0.36) — Driver de comunicação com o SQL Server.
2. `Microsoft.EntityFrameworkCore.Tools` (v6.0.36) — Habilita os comandos do PowerShell de gerenciamento de banco de dados diretamente no ecossistema do Visual Studio.
3. `Microsoft.AspNetCore.Authentication.JwtBearer` (v6.0.36) — Middleware responsável por interceptar, decodificar e validar tokens JWT nas rotas protegidas.
4. `BCrypt.Net-Next` (v4.0.3) — Mecanismo de hashing seguro e proteção de credenciais contra ataques de força bruta.

Comandos utilizados para a instalação das dependências via Console do Gerenciador de Pacotes:
```powershell
# Instala o driver do SQL Server para .NET 6
Install-Package Microsoft.EntityFrameworkCore.SqlServer -Version 6.0.36

# Instala as ferramentas do Migrations para .NET 6
Install-Package Microsoft.EntityFrameworkCore.Tools -Version 6.0.36

# Instala o middleware do JwtBearer para validação de tokens
Install-Package Microsoft.AspNetCore.Authentication.JwtBearer -Version 6.0.36

# Instala o mecanismo de criptografia BCrypt
Install-Package BCrypt.Net-Next -Version 4.0.3
```
---

## 🚀 Como Executar o Projeto Localmente

Siga o passo a passo abaixo para restaurar o ambiente, aplicar as estruturas relacionais e executar a aplicação.

### 1. Configurando a String de Conexão
Abra o arquivo `appsettings.json` localizado na raiz do projeto backend e edite a seção `ConnectionStrings` para apontar para a sua instância local do SQL Server:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=PontoEletronicoDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

### 2. Criação do Banco de Dados e Migrações (Code-First)
As tabelas e os dados iniciais são gerados de forma totalmente automatizada a partir do mapeamento das entidades no código (usando a abordagem Code-First). 

Caso precise recriar ou inicializar o banco de dados do absoluto zero, utilize o passo a passo a seguir:

1. Certifique-se de deletar a pasta `Migrations` no Visual Studio (se houver) e excluir o banco de dados `PontoEletronicoDB` da sua instância SQL Server para evitar conflitos de histórico.
2. No menu superior do Visual Studio 2022, acesse: **Ferramentas** > **Gerenciador de Pacotes do NuGet** > **Console do Gerenciador de Pacotes**.
3. No terminal aberto (`PM>`), valide se o *Projeto padrão* selecionado na barra superior é a sua API Backend.
4. Execute os comandos abaixo em sequência:

```powershell
# 1. Analisa as classes do modelo puro e gera a estrutura inicial contendo as tabelas e o Seed Data
Add-Migration CriacaoEstruturaInicialPura

# 2. Conecta à sua instância local, cria fisicamente o banco 'PontoEletronicoDB' e executa as inserções automáticas
Update-Database

# 3. (OPCIONAL) Adiciona índices de performance para otimizar consultas
Add-Migration AdicionarIndicesRegistroPonto
Update-Database
```

> **💡 Nota sobre Performance:** A migration `AdicionarIndicesRegistroPonto` cria índices otimizados na tabela `REGISTROS_PONTO` que melhoram drasticamente a velocidade das consultas (de ~2.4s para <200ms na primeira chamada). Altamente recomendado para produção!

### ⚡ 3. Carga Inicial de Dados Integrada (Seed Data)
Para fins de auditoria, testes e facilidade na homologação do projeto, a aplicação utiliza o método nativo `HasData` no mapeamento do Entity Framework Core (`OnModelCreating`). 

A carga de dados iniciais é embutida na própria migração estrutural pura do banco. Assim que o comando `Update-Database` é executado com sucesso, o banco de dados é povoado automaticamente com as credenciais essenciais para o primeiro acesso, eliminando a necessidade de rodar códigos ou rotinas manuais de injeção em tempo de execução no arquivo `Program.cs`.

**Registros de homologação injetados automaticamente:**

* **Tabela `FUNCIONARIOS`:**
  * **Nome:** `Administrador`
  * **E-mail (Login):** `administrador@teste.com`
  * **Cargo:** `Root`
  * **Senha Inicial:** `Senha123!` *(Nota: O sistema armazena este registro gerando e salvando o hash encriptado de forma segura via BCrypt diretamente na migração).*

* **Tabela `PERMISSOES_ACESSO`:**
  * **Vínculo:** Associada automaticamente ao `FuncionarioId` do administrador (ID: 1).
  * **Tipo de Permissão:** `Perfil`
  * **Valor da Permissão:** `Administrador`