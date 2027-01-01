# Analisador de Projetos para Vagas

Aplicação web que ajuda a escolher quais projetos do portfólio colocar no currículo para cada vaga. Você envia o README de cada projeto, cola a descrição da vaga, e o app devolve um ranking dos projetos que mais combinam com ela, olhando primeiro as stacks.

**Deploy:** https://projetos-para-o-curriculo.vercel.app

## O problema

Ao se candidatar a vagas diferentes, é comum ficar em dúvida sobre quais projetos destacar no currículo. Comparar a stack de cada projeto com os requisitos de cada vaga, um por um, é trabalhoso e fácil de errar.

## Como funciona

1. Você adiciona seus projetos enviando o arquivo README (`.md` ou `.txt`) ou o link do README de cada um.
2. O app lê o README e extrai as tecnologias que o projeto afirma usar.
3. Você cola a descrição de uma vaga.
4. O app separa as tecnologias obrigatórias e os diferenciais da vaga e compara com cada projeto.
5. O resultado mostra os projetos que passam no filtro e os que não passam, com o score, o que cada projeto cobre e o que falta.

## Regra principal

A inteligência artificial só extrai informação. O cálculo do score, o filtro e o ranking são feitos por código determinístico: com as mesmas tecnologias extraídas, o resultado é sempre o mesmo.

## Como o score é calculado

- As tecnologias obrigatórias valem até 85 pontos e os diferenciais até 15.
- Se a vaga não tiver diferenciais, as obrigatórias valem 100. Se não tiver obrigatórias, os diferenciais passam a valer como obrigatórios.
- Passa no filtro o projeto que cobre pelo menos 50% das obrigatórias.
- O ranking segue o score. No empate, vale o número de obrigatórias cobertas e depois o nome.
- Só entram na análise os projetos ativos com alguma tecnologia na stack.

## Telas

- **Projetos** (`/`): cadastro por arquivo ou link do README, com a lista extraída pela IA, a stack normalizada e a stack manual editável. Permite ativar, desativar e apagar.
- **Nova análise** (`/analise`): campo para colar a descrição da vaga.
- **Resultado** (`/resultado/[id]`): projetos que passam e que não passam no filtro, com score, tecnologias cobertas e faltantes e a explicação de cada um.
- **Histórico** (`/historico`): abre e apaga análises salvas.
- **Entrar** (`/entrar`): acesso protegido por senha.

## Status

MVP concluído. A lógica foi validada em um protótipo no Google AI Studio e depois migrada, fase por fase, para a versão completa com Next.js e PostgreSQL.

## Detalhes técnicos

- **Proteção de acesso:** cookie de sessão assinado e `HttpOnly`, com `src/proxy.js` bloqueando as páginas e rotas protegidas.
- **IA somente no servidor:** a chave do Gemini e os prompts não vão para o navegador.
- **Cache por hash SHA-256:** a IA só é chamada de novo quando o conteúdo do README muda.
- **Normalização:** um dicionário de sinônimos e implicações padroniza os nomes das tecnologias.
- **Persistência:** análises e resultados são gravados em uma transação no PostgreSQL.
- **Validação:** as entradas das APIs são validadas com Zod.

## API

| Rota | Métodos | Função |
|------|---------|--------|
| `/api/projects` | `GET`, `POST` | Lista e cadastra projetos |
| `/api/projects/[id]` | `PATCH`, `DELETE` | Atualiza e apaga um projeto |
| `/api/analyses` | `GET`, `POST` | Lista e cria análises |
| `/api/analyses/[id]` | `GET`, `DELETE` | Detalha e apaga uma análise |
| `/api/auth/login` | `POST` | Inicia a sessão |
| `/api/auth/logout` | `POST` | Encerra a sessão |
| `/api/health` | `GET` | Verifica a conexão com o banco |

## Stack

- Next.js (App Router) com JavaScript puro
- React
- Tailwind CSS 4
- Lucide React
- PostgreSQL com o driver `pg`
- Zod
- Gemini API com o SDK `@google/genai`
- APIs REST
- ESLint
- Git e GitHub
- Vercel (hospedagem) e Neon (banco de produção)

## Estrutura do repositório

- `src/app/` páginas e rotas da aplicação
- `src/components/` componentes React
- `src/services/` chamadas do navegador à API
- `src/lib/` código compartilhado e puro (dicionário de tecnologias, normalização, matching e validação)
- `src/server/` código exclusivo de servidor (banco, autenticação, Gemini, repositórios e serviços)
- `src/proxy.js` proteção de acesso
- `database/` schema SQL do PostgreSQL

## Como rodar localmente

Você precisa de Node.js 20.9 ou superior, PostgreSQL e uma chave da API do Gemini.

1. Instale as dependências:

```bash
npm install
```

2. Crie um banco PostgreSQL e execute nele o arquivo `database/schema.sql`.

3. Crie um arquivo `.env.local` na raiz do projeto, usando o `.env.example` como base:

- `DATABASE_URL`: string de conexão do PostgreSQL.
- `APP_PASSWORD`: senha de acesso do app.
- `APP_SESSION_SECRET`: texto longo e aleatório usado para assinar o cookie de sessão.
- `GEMINI_API_KEY`: chave da API do Gemini, gerada no Google AI Studio.
- `GEMINI_MODEL`: modelo do Gemini usado na extração.

> Sem `APP_PASSWORD` e `APP_SESSION_SECRET` não é possível entrar no app. Sem as variáveis do Gemini não é possível extrair tecnologias dos projetos e das vagas.

4. Inicie o servidor de desenvolvimento e acesse `http://localhost:3000`:

```bash
npm run dev
```

5. Para verificar lint e build:

```bash
npm run lint
npm run build
```

## Autor

Desenvolvido por **Vinícius Pereira** como projeto de portfólio fullstack.
