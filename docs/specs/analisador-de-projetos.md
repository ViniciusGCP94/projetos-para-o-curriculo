# Analisador de Projetos para Vagas: especificação

## Objetivo
Ajudar a escolher quais projetos colocar no currículo para cada vaga. O usuário envia o README de cada projeto, o app descobre a stack e guarda. Depois o usuário cola a descrição de uma vaga e o app devolve um ranking dos projetos pela aderência de stack, separando os que passam e os que não passam no filtro, com o motivo.

## Regra principal
A IA só extrai informação. Quem calcula score, filtro e ranking é código determinístico. O mesmo input deve sempre dar o mesmo resultado.

## Escopo do MVP
Entra: cadastro de projeto por arquivo ou link do README, extração e correção manual da stack, análise de vaga, ranking, histórico de análises.
Fora do MVP: API do GitHub, busca de repositórios por username, commits e PRs, histórico de melhorias dos projetos, leitura de package.json, geração de texto de currículo, recomendação do melhor trio de projetos.

## Stack técnica
- Next.js (App Router), JavaScript puro, Tailwind CSS 4
- PostgreSQL com pg e validação de entrada com Zod
- Gemini via @google/genai, chamado somente no servidor; chave em GEMINI_API_KEY e modelo em GEMINI_MODEL
- O SDK do Gemini, os prompts e o acesso ao banco ficam só no servidor. O navegador chama as rotas em /api
- O cálculo do score roda no servidor: o navegador envia só o texto da vaga

## Entrada de projetos
- Arquivo .md ou .txt, mais o campo "Nome do projeto" (obrigatório)
- Link do README: links github.com/.../blob/... são convertidos para raw.githubusercontent.com; links já raw são usados como estão; outros links são tentados e, se falharem, o app sugere enviar o arquivo
- Calcula o hash do conteúdo e só chama o Gemini de novo se o hash mudou
- Mesmo nome ou mesmo link atualiza o projeto em vez de duplicar
- Não salva o texto inteiro do README: salva o hash, a lista bruta do Gemini e a stack detectada

## Extração da stack do README
- O Gemini devolve só o que o README afirma usar, em JSON, com seed 42 e raciocínio LOW, sem enviar temperatura
- Cada tecnologia vem como item separado e sem número de versão
- Além de linguagens, frameworks, bancos e ferramentas, inclui conceitos e padrões que o README afirma explicitamente (REST API, JWT, MVC, RBAC, Docker, CI/CD e similares)
- Ignora ferramentas só de documentação (Postman, dbdiagram.io) e itens como "ES Modules", a menos que o README os apresente como parte da stack
- Nunca infere: Git só conta se o README citar; um link do GitHub não basta
- Lê todas as seções do README, com atenção às seções de Stack; envia no máximo os primeiros 15.000 caracteres

## Normalização
- Remove números de versão ("React 18" vira "React", "React Router DOM v6" vira "React Router")
- Separa itens compostos ("Git/Github" vira Git e GitHub)
- Dicionário de sinônimos com nome canônico e aliases (react, reactjs, react.js; node, nodejs; postgres, postgresql; REST, RESTful, API REST, REST API vira "REST API"; pg-pool vira pg; bcryptjs vira bcrypt; sass vira SCSS)
- Tecnologia fora do dicionário fica como veio, limpa e com a primeira letra maiúscula
- Campo implies: React, Node.js, Express e Next.js implicam JavaScript; Next.js implica React; Express implica Node.js. REST não é implicado por nada. Itens implícitos aparecem marcados como "inferida"

## Stack efetiva de um projeto
Se o usuário editou a stack manual, vale a manual. Senão, vale a detectada mais as tecnologias implícitas. Projeto sem nenhuma tecnologia aparece à parte com o aviso "sem stack detectada".

## Extração da vaga
- O Gemini devolve título, tipo (frontend, backend, fullstack ou desconhecido), senioridade, tecnologias obrigatórias e tecnologias diferenciais
- Obrigatório: "requisitos", "você precisa". Diferencial: "desejável", "será um plus", "para se destacar"
- Ignora soft skills, anos de experiência, nível de inglês e outros itens que não são tecnologias
- Se a mesma tecnologia aparecer nas duas listas, fica só nas obrigatórias
- Os nomes passam pela mesma normalização dos projetos

## Cálculo
- Obrigatórias valem até 85 pontos e diferenciais até 15: score = 85 x (obrigatórias cobertas / total) + 15 x (diferenciais cobertos / total), arredondado
- Sem diferenciais, as obrigatórias valem 100. Sem obrigatórias, os diferenciais passam a valer como obrigatórios
- Passa no filtro quem cobre pelo menos 50% das obrigatórias (constante PASS_THRESHOLD = 0.5)
- Ranking por score decrescente; desempate por mais obrigatórias cobertas e depois por nome
- Só entram projetos ativos com stack efetiva não vazia
- A explicação de cada projeto é montada por template, sem IA (exemplo: "Cobre 4 de 5 obrigatórias. Falta: Docker.")

## Telas
1. Projetos: adicionar projeto; lista com a lista bruta do Gemini, a stack normalizada e a stack manual editável lado a lado; ativar, desativar e apagar
2. Nova análise: campo para colar a vaga
3. Resultado: dados da vaga, stacks extraídas, grupos "Passam no filtro" e "Não passam no filtro", com score, cobertas e faltantes
4. Histórico: análises salvas, com abrir e apagar

## Erros tratados
Arquivo vazio, de tipo errado ou muito grande; link ilegível; cota ou falha do Gemini (com botão de tentar de novo); vaga vazia ou curta demais; nenhum projeto ativo.

## Decisões em aberto
- Como proteger o app quando estiver no ar: senha simples, dono por registro (owner_id) ou manter localStorage na versão pública; mais limite de requisições em /api/extract
- Ajustes no schema: raw_technologies em projects, índices UNIQUE por nome e por link, senioridade sem acento, job_title opcional, updated_at preenchido pelo código
- Apagar ou só desativar um projeto, para não alterar análises antigas

### Depois que eu testar o MVP acima

**OBS**: Futuramente pretendo ver se consigo colocar mais features para melhorar a parte da análise como ver os commits e os PRs. E também adicionar as melhorias feitas no projeto o que mudou e o que melhorou.

## Plano 

Quero ver se consigo fazer gratuitamente o que coloquei na descrição do projeto e se tudo funcionar vou ver se é possível implementer o que está na **OBS**.