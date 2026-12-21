import 'server-only';
import { hashReadme } from '../hash.js';
import { extractStackFromReadme } from '../gemini.js';
import { normalizeTechList } from '../../lib/normalizeTech.js';
import { getEffectiveStackDetails } from '../../lib/matching.js';
import {
  listProjects as listProjectsRepo,
  findProjectById,
  findProjectByNameOrUrl,
  insertProject,
  updateProject as updateProjectRepo,
  deleteProject as deleteProjectRepo,
} from '../repositories/projects.js';

function formatProject(project) {
  if (!project) return null;

  const { inferredStack, effectiveStack } = getEffectiveStackDetails(project);

  return {
    id: project.id,
    name: project.name,
    sourceType: project.sourceType,
    sourceUrl: project.sourceUrl,
    isActive: project.isActive,
    rawTechnologies: project.rawTechnologies || [],
    detectedTechnologies: project.detectedTechnologies || [],
    manualTechnologies: project.manualTechnologies ?? null,
    implicitTechnologies: inferredStack,
    effectiveTechnologies: effectiveStack,
    updatedAt: project.updatedAt,
  };
}

async function listProjects() {
  const projects = await listProjectsRepo();
  return projects.map(formatProject);
}

async function saveProjectFromReadme({ name, sourceType, sourceUrl, readmeText }) {
  const readmeHash = hashReadme(readmeText);
  const existing = await findProjectByNameOrUrl(name, sourceUrl);

  if (existing && existing.readmeHash === readmeHash) {
    return {
      project: formatProject(existing),
      action: 'unchanged',
    };
  }

  const rawTechnologies = await extractStackFromReadme(readmeText);
  const detectedTechnologies = normalizeTechList(rawTechnologies);

  if (existing) {
    const updated = await updateProjectRepo(existing.id, {
      name,
      sourceType,
      sourceUrl: sourceUrl ?? existing.sourceUrl,
      readmeHash,
      rawTechnologies,
      detectedTechnologies,
    });

    return {
      project: formatProject(updated),
      action: 'updated',
    };
  }

  const created = await insertProject({
    name,
    sourceType,
    sourceUrl: sourceUrl ?? null,
    readmeHash,
    rawTechnologies,
    detectedTechnologies,
  });

  return {
    project: formatProject(created),
    action: 'created',
  };
}

async function updateProject(id, fields) {
  const existing = await findProjectById(id);
  if (!existing) {
    return null;
  }

  const payload = {};

  if (fields.name !== undefined) {
    payload.name = fields.name;
  }

  if (fields.isActive !== undefined) {
    payload.isActive = fields.isActive;
  }

  if (fields.manualTechnologies !== undefined) {
    payload.manualTechnologies =
      fields.manualTechnologies === null
        ? null
        : normalizeTechList(fields.manualTechnologies);
  }

  const updated = await updateProjectRepo(id, payload);
  return formatProject(updated);
}

async function deleteProject(id) {
  return deleteProjectRepo(id);
}

export { listProjects, saveProjectFromReadme, updateProject, deleteProject };