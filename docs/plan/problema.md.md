# Resumo: GitHub Copilot para Selecionar Projetos no Currículo

**Data:** 2026-12-14  
**Contexto:** Usuário possui projetos Fullstack (Next.js), Front-End (React) e Back-End (2 básicos) e quer saber se o Copilot gratuito ajuda a escolher os 3 melhores para cada vaga.

---

## Resposta Curta

Não de forma **automática e completa**, mas **sim como assistente parcial** — desde que o usuário orquestre o processo manualmente.

---

## O que o Copilot Faz vs. Não Faz

| ✅ Consegue Fazer | ❌ Não Faz |
|-------------------|-----------|
| Analisar código individual de cada repositório | Comparar múltiplos repos simultaneamente |
| Gerar bullets técnicos prontos para currículo | Entender a vaga sem você colar o texto completo |
| Sugerir priorização se você der contexto da vaga | Avaliar impacto de negócio (métricas são informação sua) |
| Identificar gaps técnicos vs. requisitos | Evitar sugerir projeto complexo mas irrelevante para a vaga |

---

## Workflow Prático (Usando Só o Gratuito)

```text
1. VS Code + Copilot Chat aberto
   ↓
2. Abra o Repo A (Next.js) 
   → Prompt: "Analise a arquitetura, padrões e complexidade. 
     Destaque decisões técnicas relevantes para [cargo alvo]"
   → Copie o resultado
   ↓
3. Repita para Repo B (React) e Repo C (Back-end)
   ↓
4. Novo chat no Copilot, cole:
   - Descrição completa da vaga
   - Os 3 resumos técnicos gerados
   - Seu nível de senioridade alvo

   → Prompt: "Como tech lead contratando para [cargo], 
     ranqueie estes projetos de 1-3 para maximizar chance de entrevista.
     Justifique: 2 bullets técnicos + 1 bullet 'por que importa para esta vaga'"
   ↓
5. Prompt final: "Escreva a seção 'Projetos Selecionados' do currículo 
   usando apenas os 2 primeiros, com 3 bullets cada, máximo 2 linhas por bullet"
```

---

## Análise dos Projetos do Usuário

| Projeto | Prioridade | Quando Usar | Observação |
|---------|-----------|-------------|------------|
| **Fullstack Next.js** | ⭐ Principal | 90% das vagas (mesmo front-end puro) | Mostra arquitetura completa, API routes, SSR/SSG, integração com banco |
| **Front React** | Segundo | Vagas front-end específicas | Só entra se tiver complexidade real (Context/Hooks complexos, performance, testes) |
| **Back-end básicos (2)** | Apoio | Vagas júnior/estágio | "Bem básicos" não devem ser destaque; deixar como link no GitHub |

**Regra prática:** O projeto Fullstack Next.js é o **âncora** do currículo. React puro entra como complemento se for robusto. Backs básicos servem como evidência de consistência, não como vendedor principal.

---

## Alternativa para Automação Maior

| Ferramenta | Melhor Para |
|-----------|-------------|
| **ChatGPT/Claude** (gratuito) | Comparar múltiplos projetos de uma vez (cola READMEs + vaga, ele ranqueia) |
| **GitHub Copilot** | Análise profunda do código (realmente lê os arquivos) |

---
