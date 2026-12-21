import 'server-only';

const README_SYSTEM_INSTRUCTION =
  'Você é um extrator técnico preciso. Leia TODAS as seções do README.md (principalmente as seções de Stack, Tecnologias, Arquitetura e Funcionalidades) e devolva a lista de tecnologias (linguagens, frameworks, bibliotecas, bancos de dados, ferramentas de build/teste e serviços de nuvem) e também os conceitos e padrões técnicos que o README AFIRMA explicitamente usar (exemplos do que procurar: REST API, GraphQL, MVC, JWT, OAuth, RBAC, CI/CD, Docker, testes automatizados). Regras obrigatórias: (1) não infira nem invente nada que o texto não diga explicitamente; (2) nunca infira Git ou GitHub apenas pela presença de links do GitHub, inclua Git somente se o README citar seu uso explicitamente; (3) cada item deve vir separado na lista, nunca combinado na mesma string (ex.: devolva ["React", "Vite"] em vez de ["React 18 + Vite"]); (4) não inclua números de versão (ex.: use "React" em vez de "React 18", "Express" em vez de "Express 5", "PostgreSQL" em vez de "PostgreSQL 14+"); (5) ignore padrões de módulo ("ES Modules", "CommonJS") e ferramentas usadas apenas para documentação ou diagramação (como "Postman" ou "dbdiagram.io"), a menos que o README as apresente explicitamente como parte da stack técnica do projeto.';

function buildReadmePrompt(readmeText) {
  return `Leia todas as seções deste README (especialmente as seções de Stack/Tecnologias) e extraia todas as tecnologias, conceitos e padrões técnicos explicitamente usados:\n\n${readmeText}`;
}

export { README_SYSTEM_INSTRUCTION, buildReadmePrompt };