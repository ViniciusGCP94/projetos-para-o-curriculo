import  TECH_ALIASES  from "./techAliases.js";

/**
 * Termos que não representam tecnologias de desenvolvimento e devem ser
 * descartados na normalização (ex.: padrões de módulo ou conceitos genéricos).
 */
const IGNORED_TERMS = new Set([
  "esmodules",
  "esmodule",
  "esm",
  "commonjs",
  "cjs",
  "poo",
  "oop",
  "solid",
  "cleancode",
  "cleanarchitecture",
]);

/**
 * Remove pontuação, espaços e diferenciação de maiúsculas/minúsculas
 * para construir a chave de busca no dicionário.
 */
function buildLookupKey(raw) {
  return String(raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.\-_/\\,;:+()[\]{}]/g, " ")
    .replace(/\s+/g, "")
    .trim();
}

/**
 * Remove números e sufixos de versão ao final do nome da tecnologia.
 * Ex.: "React 18" -> "React", "React Router DOM v6" -> "React Router DOM",
 * "PostgreSQL 14+" -> "PostgreSQL", "Express 5.0" -> "Express".
 */
function stripTechVersion(raw) {
  let result = String(raw || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!result) {
    return "";
  }

  let prev;
  do {
    prev = result;
    result = result
      .replace(/\s*\((?:v\.?\s*|vers[aã]o\s*)?\d+(?:\.\d+)*(?:\.x)?\+?(?:\s*lts)?\)\s*$/i, "")
      .replace(/\s+(?:v\.?\s*)?\d+(?:\.\d+)*(?:\.x)?\+?(?:\s+lts)?\s*$/i, "")
      .trim();
  } while (result !== prev);

  return result;
}

const ALIAS_MAP = new Map();
const IMPLIES_MAP = new Map();

for (const entry of TECH_ALIASES) {
  ALIAS_MAP.set(buildLookupKey(entry.canonical), entry.canonical);
  for (const alias of entry.aliases) {
    ALIAS_MAP.set(buildLookupKey(alias), entry.canonical);
  }
  if (Array.isArray(entry.implies) && entry.implies.length > 0) {
    IMPLIES_MAP.set(entry.canonical.toLowerCase(), entry.implies);
  }
}

function splitCompoundItem(rawItem) {
  const cleaned = String(rawItem || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) {
    return [];
  }

  // Se o texto inteiro (ou sem versão) já existir no dicionário, não quebra (ex.: Shadcn/ui, CI/CD)
  const directKey = buildLookupKey(stripTechVersion(cleaned));
  if (directKey && ALIAS_MAP.has(directKey)) {
    return [cleaned];
  }

  return cleaned
    .split(/\s*(?:,|;|\s+\+\s+|\s+&\s+|\s+(?:com|with|and|e)\s+|\/)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Normaliza o nome de uma tecnologia para seu nome canônico,
 * removendo números de versão antes da comparação.
 * Retorna "" se o termo for vazio ou um item ignorado (como "ES Modules").
 */
function normalizeTech(rawName) {
  if (typeof rawName !== "string") {
    return "";
  }
  const cleaned = rawName.replace(/\s+/g, " ").trim();
  if (!cleaned) {
    return "";
  }

  // Tenta correspondência direta antes de remover versão (preserva ES6, HTML5, CSS3)
  const rawKey = buildLookupKey(cleaned);
  if (IGNORED_TERMS.has(rawKey)) {
    return "";
  }
  if (rawKey && ALIAS_MAP.has(rawKey)) {
    return ALIAS_MAP.get(rawKey);
  }

  const withoutVersion = stripTechVersion(cleaned);
  if (!withoutVersion) {
    return "";
  }

  const key = buildLookupKey(withoutVersion);
  if (!key || IGNORED_TERMS.has(key)) {
    return "";
  }
  if (ALIAS_MAP.has(key)) {
    return ALIAS_MAP.get(key);
  }

  return withoutVersion.charAt(0).toUpperCase() + withoutVersion.slice(1);
}

/**
 * Separa itens compostos, remove versões, normaliza cada tecnologia
 * e remove vazios, ignorados e duplicados preservando a ordem.
 */
function normalizeTechList(list) {
  if (!Array.isArray(list)) {
    return [];
  }
  const seen = new Set();
  const result = [];

  for (const rawItem of list) {
    if (typeof rawItem !== "string") {
      continue;
    }
    const parts = splitCompoundItem(rawItem);
    for (const part of parts) {
      const normalized = normalizeTech(part);
      if (!normalized) {
        continue;
      }
      const dedupeKey = normalized.toLowerCase();
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        result.push(normalized);
      }
    }
  }
  return result;
}

/**
 * Retorna apenas as tecnologias inferidas a partir do campo `implies`
 * (ex.: React -> JavaScript; Express -> Node.js -> JavaScript),
 * excluindo as que já estão presentes na lista base.
 */
function getImpliedTechnologies(baseList) {
  if (!Array.isArray(baseList) || baseList.length === 0) {
    return [];
  }

  const baseKeys = new Set();
  const queue = [];

  for (const item of baseList) {
    const normalized = normalizeTech(item);
    if (!normalized) {
      continue;
    }
    const key = normalized.toLowerCase();
    if (!baseKeys.has(key)) {
      baseKeys.add(key);
      queue.push(normalized);
    }
  }

  const inferred = [];
  const seenAll = new Set(baseKeys);

  while (queue.length > 0) {
    const current = queue.shift();
    const impliedList = IMPLIES_MAP.get(current.toLowerCase()) || [];
    for (const impliedRaw of impliedList) {
      const implied = normalizeTech(impliedRaw);
      if (!implied) {
        continue;
      }
      const key = implied.toLowerCase();
      if (!seenAll.has(key)) {
        seenAll.add(key);
        inferred.push(implied);
        queue.push(implied);
      }
    }
  }

  return inferred;
}

export {
  normalizeTech,
  normalizeTechList,
  getImpliedTechnologies,
};
