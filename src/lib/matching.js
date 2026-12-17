import {getImpliedTechnologies, normalizeTechList} from "./normalizeTech.js";

const PASS_THRESHOLD = 0.5;

/**
 * Retorna os detalhes da stack efetiva do projeto:
 * - baseStack: manualTechnologies (se existir) ou detectedTechnologies, normalizadas
 * - inferredStack: tecnologias implícitas via `implies` que não estavam na base
 * - effectiveStack: união de baseStack + inferredStack
 */
function getEffectiveStackDetails(project) {
  if (!project) {
    return {
      baseStack: [],
      inferredStack: [],
      effectiveStack: [],
    };
  }

  const rawBase = Array.isArray(project.manualTechnologies)
    ? project.manualTechnologies
    : Array.isArray(project.detectedTechnologies)
    ? project.detectedTechnologies
    : [];

  const baseStack = normalizeTechList(rawBase);
  const inferredStack = getImpliedTechnologies(baseStack);

  return {
    baseStack,
    inferredStack,
    effectiveStack: [...baseStack, ...inferredStack],
  };
}

/**
 * Retorna a stack efetiva completa do projeto (base + tecnologias implícitas).
 */
function getEffectiveStack(project) {
  return getEffectiveStackDetails(project).effectiveStack;
}

function normalizeForComparison(techName) {
  return String(techName || "")
    .trim()
    .toLowerCase();
}

function formatTechList(list, limit = 4) {
  if (!list || list.length === 0) {
    return "";
  }
  if (list.length <= limit) {
    return list.join(", ");
  }
  const shown = list.slice(0, limit).join(", ");
  const remaining = list.length - limit;
  return `${shown} e +${remaining}`;
}

/**
 * Monta uma explicação curta e determinística (por template, sem IA)
 * descrevendo a cobertura de tecnologias do projeto na vaga.
 */
function buildMatchExplanation(
  matchedRequired,
  missingRequired,
  matchedNiceToHave,
  totalRequired,
  totalNiceToHave
) {
  if (totalRequired === 0) {
    return "A vaga não especificou tecnologias técnicas para comparação.";
  }

  const coveredCount = matchedRequired.length;
  const parts = [];

  if (coveredCount === totalRequired) {
    parts.push(`Cobre todas as ${totalRequired} obrigatórias`);
  } else {
    parts.push(`Cobre ${coveredCount} de ${totalRequired} obrigatórias`);
  }

  if (totalNiceToHave > 0 && matchedNiceToHave.length > 0) {
    parts[0] += ` e ${matchedNiceToHave.length} de ${totalNiceToHave} diferenciais`;
  }
  parts[0] += ".";

  if (missingRequired.length === 1) {
    parts.push(`Falta: ${missingRequired[0]}.`);
  } else if (missingRequired.length > 1) {
    parts.push(`Faltam: ${formatTechList(missingRequired)}.`);
  }

  return parts.join(" ");
}

/**
 * Calcula score, filtro e listas cobertas/faltantes de um único projeto
 * contra os requisitos extraídos de uma vaga.
 */
function evaluateProjectAgainstJob(project, analysis) {
  const effectiveStack = getEffectiveStack(project);
  const projectSet = new Set(effectiveStack.map(normalizeForComparison));

  const rawRequired = Array.isArray(analysis?.requiredTechnologies)
    ? analysis.requiredTechnologies
    : [];
  const rawNiceToHave = Array.isArray(analysis?.optionalTechnologies)
    ? analysis.optionalTechnologies
    : [];

  // Se não houver obrigatórias, trate os diferenciais como obrigatórios
  const hasOriginalRequired = rawRequired.length > 0;
  const effectiveRequired = hasOriginalRequired ? rawRequired : rawNiceToHave;
  const effectiveNiceToHave = hasOriginalRequired ? rawNiceToHave : [];

  const matchedRequired = [];
  const missingRequired = [];
  for (const tech of effectiveRequired) {
    if (projectSet.has(normalizeForComparison(tech))) {
      matchedRequired.push(tech);
    } else {
      missingRequired.push(tech);
    }
  }

  const matchedNiceToHave = [];
  const missingNiceToHave = [];
  for (const tech of effectiveNiceToHave) {
    if (projectSet.has(normalizeForComparison(tech))) {
      matchedNiceToHave.push(tech);
    } else {
      missingNiceToHave.push(tech);
    }
  }

  let score = 0;
  let passedFilter = false;

  if (effectiveRequired.length > 0) {
    const hasNice = effectiveNiceToHave.length > 0;
    const reqWeight = hasNice ? 85 : 100;
    const niceWeight = hasNice ? 15 : 0;

    const reqRatio = matchedRequired.length / effectiveRequired.length;
    const niceRatio = hasNice
      ? matchedNiceToHave.length / effectiveNiceToHave.length
      : 0;

    score = Math.round(reqWeight * reqRatio + niceWeight * niceRatio);
    passedFilter = reqRatio >= PASS_THRESHOLD;
  }

  const explanation = buildMatchExplanation(
    matchedRequired,
    missingRequired,
    matchedNiceToHave,
    effectiveRequired.length,
    effectiveNiceToHave.length
  );

  return {
    projectId: project.id,
    score,
    passedFilter,
    matchedRequired,
    missingRequired,
    matchedNiceToHave,
    missingNiceToHave,
    explanation,
  };
}

/**
 * Ranqueia todos os projetos ativos com stack efetiva não vazia.
 * Projetos ativos sem stack são retornados separadamente em `withoutStack`.
 */
function rankProjectsForAnalysis(projects, analysis) {
  const safeProjects = Array.isArray(projects) ? projects : [];
  const eligible = [];
  const withoutStack = [];

  for (const project of safeProjects) {
    if (!project.isActive) {
      continue;
    }
    const stack = getEffectiveStack(project);
    if (stack.length === 0) {
      withoutStack.push(project);
      continue;
    }
    const evaluation = evaluateProjectAgainstJob(project, analysis);
    eligible.push({
      ...evaluation,
      projectName: project.name || "",
    });
  }

  eligible.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (b.matchedRequired.length !== a.matchedRequired.length) {
      return b.matchedRequired.length - a.matchedRequired.length;
    }
    return a.projectName.localeCompare(b.projectName, "pt-BR", {
      sensitivity: "base",
    });
  });

  const rankedMatches = eligible.map((item, index) => ({
    projectId: item.projectId,
    score: item.score,
    rank: index + 1,
    passedFilter: item.passedFilter,
    matchedRequired: item.matchedRequired,
    missingRequired: item.missingRequired,
    matchedNiceToHave: item.matchedNiceToHave,
    missingNiceToHave: item.missingNiceToHave,
    explanation: item.explanation,
  }));

  return {
    rankedMatches,
    withoutStack,
  };
}

export {
  getEffectiveStackDetails,
  getEffectiveStack,
  evaluateProjectAgainstJob,
  rankProjectsForAnalysis,
}