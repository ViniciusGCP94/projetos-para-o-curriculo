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

Em desenvolvimento. A lógica foi validada em um protótipo feito no Google AI Studio, e agora está sendo construída a versão completa com banco de dados. A especificação está em `docs/specs/analisador-de-projetos.md`.

## Stack

- Next.js (App Router) com JavaScript
- React
- Tailwind CSS 4
- PostgreSQL com o driver pg
- Zod para validação de dados
- Gemini API com o SDK @google/genai
- ESLint
- Git e GitHub para versionamento

## Estrutura do repositório

- `src/` código da aplicação
- `database/` scripts do banco de dados
- `docs/` plano e especificação do projeto

## Variáveis de ambiente

O arquivo `.env.example` lista as variáveis necessárias: `DATABASE_URL`, `GEMINI_API_KEY` e `GEMINI_MODEL`.

## Autor

Desenvolvido por **Vinícius Pereira** como projeto de portfólio fullstack.