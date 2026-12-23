# Analisador de Projetos para Vagas

Aplicação web que ajuda a escolher quais projetos do portfólio colocar no currículo para cada vaga. Você envia o README de cada projeto, cola a descrição da vaga, e o app devolve um ranking dos projetos que mais combinam com ela, olhando primeiro as stacks.

## O problema

Ao se candidatar a vagas diferentes, é comum ficar em dúvida sobre quais projetos destacar no currículo. Comparar a stack de cada projeto com os requisitos de cada vaga, um por um, é trabalhoso e fácil de errar.

## Como funciona

1. Você adiciona seus projetos enviando o arquivo README.md ou o link do README de cada um.
2. O app lê o README e extrai as tecnologias que o projeto afirma usar.
3. Você cola a descrição de uma vaga.
4. O app separa as tecnologias obrigatórias e os diferenciais da vaga e compara com cada projeto.
5. O resultado mostra os projetos que passam no filtro e os que não passam, com o score, o que cada projeto cobre e o que falta.

## Regra principal

A inteligência artificial só extrai informação. O cálculo do score, o filtro e o ranking são feitos por código determinístico, então o mesmo input sempre gera o mesmo resultado.

## Status

Em desenvolvimento. A lógica foi validada em um protótipo feito no Google AI Studio, e agora está sendo migrada, fase por fase, para a versão completa com Next.js e PostgreSQL.

**O que já está pronto:**
- Banco de dados PostgreSQL configurado (local e produção no Neon) com schema criado.
- Rota de verificação `GET /api/health` funcionando.
- Núcleo determinístico em `src/lib/` concluído (dicionário de tecnologias com sinônimos e implicações, normalização e cálculo de score, filtro e ranking).
- Proteção de acesso por senha: tela `/entrar`, rotas `POST /api/auth/login` e `POST /api/auth/logout`, cookie de sessão assinado e `HttpOnly`, e `src/proxy.js` bloqueando as páginas e rotas protegidas.
- API de projetos em `/api/projects`: validação com Zod, extração da stack a partir do README usando Gemini no servidor, cache por hash SHA-256 (evita chamadas repetidas à IA quando o README não muda), normalização automática e rotas `GET`, `POST`, `PATCH` e `DELETE` (`/api/projects/[id]`).
- API de análises em `/api/analyses`: validação com Zod, extração de requisitos da vaga (título, tipo de atuação, senioridade, tecnologias obrigatórias e diferenciais) com Gemini no servidor, cálculo determinístico do ranking com justificativa (`explanation`), persistência transacional nas tabelas `analyses` e `matches` (`matched_optional`, `missing_optional`, `explanation`) e rotas `POST`, `GET` (lista e detalhe por `id`) e `DELETE` (`/api/analyses/[id]`).


## Stack

- Next.js (App Router) com JavaScript puro
- React
- Tailwind CSS 4
- PostgreSQL com o driver `pg`
- Zod para validação de dados
- Gemini API com o SDK `@google/genai`
- ESLint
- Git e GitHub para versionamento

## Estrutura do repositório

- `src/app/` rotas e páginas da aplicação (incluindo a tela `/entrar`, `/api/health` e as rotas de autenticação em `/api/auth`)
- `src/lib/` núcleo puro (dicionário de tecnologias, normalização e matching)
- `src/server/` código exclusivo de servidor (conexão com o banco e `auth.js`, com a lógica da sessão)
- `src/proxy.js` proteção de acesso: redireciona para `/entrar` quem não tem sessão válida
- `database/` schema SQL do PostgreSQL

## Variáveis de ambiente

O arquivo `.env.example` lista as variáveis necessárias: `DATABASE_URL`, `APP_PASSWORD`, `APP_SESSION_SECRET`, `GEMINI_API_KEY` e `GEMINI_MODEL`.

## Como rodar localmente

1. Instale as dependências:
```bash
npm install
```
2. Crie um arquivo `.env.local` na raiz do projeto com 
- `DATABASE_URL`: string de conexão do PostgreSQL;
- `APP_PASSWORD`: senha de acesso do app;
- `APP_SESSION_SECRET`: texto longo e aleatório usado para assinar o cookie de sessão;
- `GEMINI_API_KEY`: chave da API do Gemini (gerada no Google AI Studio);
- `GEMINI_MODEL`: modelo do Gemini utilizado na extração (ex.: gemini-helium).

>Obs: Sem APP_PASSWORD e APP_SESSION_SECRET não é possível entrar no app, e sem as variáveis do Gemini não é possível extrair a stack dos projetos

3. Inicie o servidor de desenvolvimento:
```
npm run dev
```

4. Para verificar lint e build:
```
npm run lint
npm run build
```

## Autor

Desenvolvido por **Vinícius Pereira** como projeto de portfólio fullstack.
