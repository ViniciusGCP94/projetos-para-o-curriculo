/**
 * Dicionário de tecnologias canônicas, seus sinônimos comuns
 * e tecnologias implícitas (`implies`).
 */
const TECH_ALIASES = [
  // Linguagens e base web
  {
    canonical: "JavaScript",
    aliases: ["javascript", "js", "es6", "es6+", "ecmascript", "vanilla js"],
  },
  {
    canonical: "TypeScript",
    aliases: ["typescript", "ts"],
  },
  {
    canonical: "HTML",
    aliases: ["html", "html5"],
  },
  {
    canonical: "CSS",
    aliases: ["css", "css3"],
  },
  {
    canonical: "SQL",
    aliases: ["sql"],
  },
  {
    canonical: "Python",
    aliases: ["python", "py", "python3"],
  },
  {
    canonical: "Java",
    aliases: ["java"],
  },

  // Front-end frameworks, libs e estado
  {
    canonical: "React",
    aliases: ["react", "reactjs", "react.js", "react js"],
    implies: ["JavaScript"],
  },
  {
    canonical: "Next.js",
    aliases: ["next", "nextjs", "next.js", "next js"],
    implies: ["React", "JavaScript"],
  },
  {
    canonical: "Vue.js",
    aliases: ["vue", "vuejs", "vue.js", "vue js", "vue3"],
  },
  {
    canonical: "Nuxt",
    aliases: ["nuxt", "nuxtjs", "nuxt.js"],
  },
  {
    canonical: "Angular",
    aliases: ["angular", "angularjs", "angular.js"],
  },
  {
    canonical: "Svelte",
    aliases: ["svelte", "sveltejs", "sveltekit"],
  },
  {
    canonical: "React Native",
    aliases: ["react native", "react-native", "rn"],
    implies: ["React", "JavaScript"],
  },
  {
    canonical: "Expo",
    aliases: ["expo", "expo.dev"],
  },
  {
    canonical: "Redux",
    aliases: ["redux", "redux toolkit", "rtk", "react-redux"],
  },
  {
    canonical: "Zustand",
    aliases: ["zustand"],
  },
  {
    canonical: "React Query",
    aliases: ["react query", "react-query", "tanstack query", "tanstack-query"],
  },
  {
    canonical: "React Router",
    aliases: [
      "react router",
      "react-router",
      "react-router-dom",
      "react router dom",
    ],
  },
  {
    canonical: "Axios",
    aliases: ["axios"],
  },

  // Estilização e UI
  {
    canonical: "Tailwind CSS",
    aliases: ["tailwind", "tailwindcss", "tailwind css"],
  },
  {
    canonical: "Bootstrap",
    aliases: ["bootstrap"],
  },
  {
    canonical: "Material UI",
    aliases: ["material ui", "material-ui", "mui"],
  },
  {
    canonical: "Styled Components",
    aliases: ["styled components", "styled-components"],
  },
  {
    canonical: "SCSS",
    aliases: ["sass", "scss"],
  },
  {
    canonical: "Shadcn/ui",
    aliases: ["shadcn", "shadcn/ui", "shadcn-ui", "shadcn ui"],
  },

  // Back-end, APIs, pacotes e ORMs
  {
    canonical: "Node.js",
    aliases: ["node", "nodejs", "node.js", "node js"],
    implies: ["JavaScript"],
  },
  {
    canonical: "Express",
    aliases: ["express", "expressjs", "express.js"],
    implies: ["Node.js", "JavaScript"],
  },
  {
    canonical: "NestJS",
    aliases: ["nest", "nestjs", "nest.js"],
    implies: ["Node.js", "JavaScript"],
  },
  {
    canonical: "Fastify",
    aliases: ["fastify"],
    implies: ["Node.js", "JavaScript"],
  },
  {
    canonical: "CORS",
    aliases: ["cors"],
  },
  {
    canonical: "dotenv",
    aliases: ["dotenv", "dot-env"],
  },
  {
    canonical: "bcrypt",
    aliases: ["bcrypt", "bcryptjs", "bcrypt.js"],
  },
  {
    canonical: "pg",
    aliases: ["pg", "pg-pool", "pg pool", "node-postgres", "node postgres"],
  },
  {
    canonical: "REST API",
    aliases: [
      "rest",
      "restful",
      "api rest",
      "rest api",
      "api restful",
      "apis restful",
      "restful api",
      "apis rest",
    ],
  },
  {
    canonical: "GraphQL",
    aliases: ["graphql", "apollo", "apollo graphql"],
  },
  {
    canonical: "MVC",
    aliases: ["mvc", "model view controller", "model-view-controller"],
  },
  {
    canonical: "OAuth",
    aliases: ["oauth", "oauth2", "oauth 2.0", "oauth 2"],
  },
  {
    canonical: "RBAC",
    aliases: ["rbac", "role-based access control", "role based access control"],
  },
  {
    canonical: "Prisma",
    aliases: ["prisma", "prisma orm", "prisma.io"],
  },
  {
    canonical: "Sequelize",
    aliases: ["sequelize"],
  },
  {
    canonical: "TypeORM",
    aliases: ["typeorm", "type-orm"],
  },
  {
    canonical: "Drizzle",
    aliases: ["drizzle", "drizzle orm", "drizzle-orm"],
  },
  {
    canonical: "Socket.IO",
    aliases: ["socket.io", "socketio", "socket io", "websockets", "websocket"],
  },
  {
    canonical: "JWT",
    aliases: ["jwt", "json web token", "jsonwebtoken"],
  },

  // Bancos de dados e BaaS
  {
    canonical: "PostgreSQL",
    aliases: ["postgres", "postgresql", "psql"],
  },
  {
    canonical: "MySQL",
    aliases: ["mysql"],
  },
  {
    canonical: "MongoDB",
    aliases: ["mongo", "mongodb", "mongoose"],
  },
  {
    canonical: "SQLite",
    aliases: ["sqlite", "sqlite3"],
  },
  {
    canonical: "Redis",
    aliases: ["redis"],
  },
  {
    canonical: "Firebase",
    aliases: ["firebase", "firestore"],
  },
  {
    canonical: "Supabase",
    aliases: ["supabase"],
  },

  // Testes
  {
    canonical: "Jest",
    aliases: ["jest"],
  },
  {
    canonical: "Vitest",
    aliases: ["vitest"],
  },
  {
    canonical: "Testing Library",
    aliases: [
      "testing library",
      "testing-library",
      "react testing library",
      "@testing-library/react",
      "rtl",
    ],
  },
  {
    canonical: "Cypress",
    aliases: ["cypress"],
  },
  {
    canonical: "Playwright",
    aliases: ["playwright"],
  },
  {
    canonical: "Testes automatizados",
    aliases: [
      "testes automatizados",
      "automated tests",
      "automated testing",
      "testes unitarios",
      "testes unitários",
      "testes de integracao",
      "testes de integração",
    ],
  },

  // Build, ferramentas, nuvem e DevOps
  {
    canonical: "Vite",
    aliases: ["vite", "vitejs"],
  },
  {
    canonical: "Webpack",
    aliases: ["webpack"],
  },
  {
    canonical: "Git",
    aliases: ["git"],
  },
  {
    canonical: "GitHub",
    aliases: ["github"],
  },
  {
    canonical: "GitHub Actions",
    aliases: ["github actions", "gh actions"],
  },
  {
    canonical: "CI/CD",
    aliases: ["ci/cd", "cicd", "ci cd"],
  },
  {
    canonical: "Docker",
    aliases: ["docker", "docker compose", "docker-compose"],
  },
  {
    canonical: "Kubernetes",
    aliases: ["kubernetes", "k8s"],
  },
  {
    canonical: "AWS",
    aliases: ["aws", "amazon web services", "s3", "ec2", "aws lambda"],
  },
  {
    canonical: "Vercel",
    aliases: ["vercel"],
  },
  {
    canonical: "Netlify",
    aliases: ["netlify"],
  },
  {
    canonical: "ESLint",
    aliases: ["eslint"],
  },
  {
    canonical: "Prettier",
    aliases: ["prettier"],
  },
  {
    canonical: "Swagger",
    aliases: ["swagger", "openapi"],
  },
  {
    canonical: "Linux",
    aliases: ["linux", "ubuntu"],
  },
];

export default TECH_ALIASES;