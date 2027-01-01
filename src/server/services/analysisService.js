import 'server-only';
import { extractRequirementsFromJob } from '../gemini.js';
import { listProjects } from '../repositories/projects.js';
import {
  createAnalysisWithMatches,
  listAnalyses,
  findAnalysisById,
  deleteAnalysisById,
} from '../repositories/analyses.js';
import { normalizeTechList } from '../../lib/normalizeTech.js';
import { rankProjectsForAnalysis } from '../../lib/matching.js';

function createHttpError(message, statusCode, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

function removeDuplicatesFromOptional(requiredList, optionalList) {
  const requiredSet = new Set(
    requiredList.map((tech) => tech.trim().toLowerCase())
  );

  return optionalList.filter(
    (tech) => !requiredSet.has(tech.trim().toLowerCase())
  );
}

async function createAnalysis(jobText) {
  const allProjects = await listProjects();
  const activeProjects = allProjects.filter((project) => project.isActive);

  if (rankedMatches.length === 0) {
    throw createHttpError(
      'Nenhum projeto ativo com stack detectada foi encontrado. Adicione ou ative projetos antes de analisar uma vaga.',
      422,
      'NO_ELIGIBLE_PROJECTS'
    );
  }

  const extracted = await extractRequirementsFromJob(jobText);
  
  const requiredTechnologies = normalizeTechList(extracted.requiredTechnologies);
  const rawOptional = normalizeTechList(extracted.optionalTechnologies);
  const optionalTechnologies = removeDuplicatesFromOptional(
    requiredTechnologies,
    rawOptional
  );

  const { rankedMatches, withoutStack } = rankProjectsForAnalysis(
    activeProjects,
    {
      requiredTechnologies,
      optionalTechnologies,
    }
  );

  if (rankedMatches.length === 0) {
    throw createHttpError(
      'Nenhum projeto ativo com stack detectada foi encontrado. Adicione ou ative projetos antes de analisar uma vaga.',
      422,
      'NO_ELIGIBLE_PROJECTS'
    );
  }

  const projectNamesById = new Map(
    activeProjects.map((project) => [project.id, project.name])
  );

  const matchesToSave = rankedMatches.map((match) => ({
    projectId: match.projectId,
    score: match.score,
    rank: match.rank,
    passedFilter: match.passedFilter,
    matchedRequired: match.matchedRequired,
    missingRequired: match.missingRequired,
    matchedOptional: match.matchedOptional,
    missingOptional: match.missingOptional,
    explanation: match.explanation,
  }));

  
  const analysis = await createAnalysisWithMatches(
    {
      jobText,
      jobTitle: extracted.jobTitle ?? null,
      roleType: extracted.roleType,
      seniority: extracted.seniority,
      requiredTechnologies,
      optionalTechnologies,
    },
    matchesToSave
  );
  

  const ranking = matchesToSave.map((match) => ({
    ...match,
    name: projectNamesById.get(match.projectId) || '',
  }));

  const projectsWithoutStack = withoutStack.map((project) => ({
    id: project.id,
    name: project.name,
  }));

  return {
    analysis,
    ranking,
    projectsWithoutStack,
  };
}

async function getAnalyses() {
  return listAnalyses();
}

async function getAnalysisById(id) {
  const result = await findAnalysisById(id);

  if (!result) {
    throw createHttpError('Análise não encontrada.', 404, 'ANALYSIS_NOT_FOUND');
  }

  return {
    analysis: result.analysis,
    ranking: result.ranking,
    projectsWithoutStack: [],
  };
}

async function removeAnalysis(id) {
  const deleted = await deleteAnalysisById(id);

  if (!deleted) {
    throw createHttpError('Análise não encontrada.', 404, 'ANALYSIS_NOT_FOUND');
  }
}

export {
  createAnalysis,
  getAnalyses,
  getAnalysisById,
  removeAnalysis,
};