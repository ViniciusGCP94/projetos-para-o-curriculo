'use client';

import { useState } from 'react';
import { deleteProject, updateProject } from '@/services/projectsApi';

function parseManualInput(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function TechList({ items, emptyMessage, badgeClassName, inferredSet }) {
  if (!items || items.length === 0) {
    return <p className="text-xs text-slate-400">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((tech) => {
        const isInferred = inferredSet?.has(tech);
        return (
          <span
            key={tech}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClassName}`}
          >
            <span>{tech}</span>
            {isInferred && (
              <span className="rounded bg-white/70 px-1 text-[10px] font-normal text-slate-600">
                inferida
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function ProjectCard({ project, onProjectUpdated, onProjectDeleted }) {
  const rawTechnologies = project.raw_technologies || [];
  const detectedTechnologies = project.detected_technologies || [];
  const inferredTechnologies = project.inferred_technologies || [];
  const manualTechnologies = project.manual_technologies || [];
  const inferredSet = new Set(inferredTechnologies);

  const [isEditingManual, setIsEditingManual] = useState(false);
  const [manualInput, setManualInput] = useState(manualTechnologies.join(', '));
  const [busyAction, setBusyAction] = useState(''); // '' | 'manual' | 'toggle' | 'delete'
  const [error, setError] = useState('');

  const isActive = project.is_active !== false;
  const hasEffectiveStack =
    manualTechnologies.length > 0 ||
    detectedTechnologies.length > 0 ||
    inferredTechnologies.length > 0;

  async function handleSaveManual(event) {
    event.preventDefault();
    setError('');
    setBusyAction('manual');

    try {
      const parsed = parseManualInput(manualInput);
      const updated = await updateProject(project.id, {
        manual_technologies: parsed.length > 0 ? parsed : null,
      });

      setIsEditingManual(false);
      if (onProjectUpdated) {
        onProjectUpdated(updated);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível salvar a stack manual.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleClearManual() {
    setError('');
    setBusyAction('manual');

    try {
      const updated = await updateProject(project.id, {
        manual_technologies: null,
      });
      setManualInput('');
      setIsEditingManual(false);
      if (onProjectUpdated) {
        onProjectUpdated(updated);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível limpar a stack manual.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleToggleActive() {
    setError('');
    setBusyAction('toggle');

    try {
      const updated = await updateProject(project.id, {
        is_active: !isActive,
      });
      if (onProjectUpdated) {
        onProjectUpdated(updated);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível alterar o status do projeto.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Apagar o projeto "${project.name}"? Atenção: isso também remove os registros dele em análises antigas e pode alterar resultados já salvos. Para uso normal, prefira desativar.`
    );
    if (!confirmed) {
      return;
    }

    setError('');
    setBusyAction('delete');

    try {
      await deleteProject(project.id);
      if (onProjectDeleted) {
        onProjectDeleted(project.id);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível apagar o projeto.');
    } finally {
      setBusyAction('');
    }
  }

  return (
    <article
      className={`rounded-xl border p-5 shadow-sm transition-opacity ${
        isActive
          ? 'border-slate-200 bg-white'
          : 'border-slate-200 bg-slate-50 opacity-75'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              {project.name}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                isActive
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {isActive ? 'Ativo' : 'Inativo'}
            </span>
            {!hasEffectiveStack && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                sem stack detectada
              </span>
            )}
          </div>

          {project.source_url && (
            <a
              href={project.source_url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block break-all text-xs text-slate-500 underline hover:text-slate-800"
            >
              {project.source_url}
            </a>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleActive}
            disabled={busyAction !== ''}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busyAction === 'toggle'
              ? 'Salvando...'
              : isActive
                ? 'Desativar'
                : 'Ativar'}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={busyAction !== ''}
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busyAction === 'delete' ? 'Apagando...' : 'Apagar'}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-3">
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Lista bruta (Gemini)
          </h4>
          <TechList
            items={rawTechnologies}
            emptyMessage="Nenhuma tecnologia retornada."
            badgeClassName="bg-slate-100 text-slate-700"
          />
        </div>

        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Stack normalizada
          </h4>
          <TechList
            items={[...detectedTechnologies, ...inferredTechnologies]}
            emptyMessage="Nenhuma stack normalizada."
            badgeClassName="bg-sky-100 text-sky-800"
            inferredSet={inferredSet}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Stack manual
            </h4>
            {!isEditingManual && (
              <button
                type="button"
                onClick={() => {
                  setManualInput(manualTechnologies.join(', '));
                  setIsEditingManual(true);
                  setError('');
                }}
                className="text-xs font-medium text-slate-700 underline hover:text-slate-900"
              >
                Editar
              </button>
            )}
          </div>

          {isEditingManual ? (
            <form onSubmit={handleSaveManual} className="space-y-2">
              <textarea
                rows={3}
                value={manualInput}
                onChange={(event) => setManualInput(event.target.value)}
                placeholder="Ex.: React, Node.js, PostgreSQL"
                className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
              <p className="text-[11px] text-slate-500">
                Separe as tecnologias por vírgula.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={busyAction !== ''}
                  className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {busyAction === 'manual' ? 'Salvando...' : 'Salvar'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingManual(false)}
                  disabled={busyAction !== ''}
                  className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                >
                  Cancelar
                </button>
                {manualTechnologies.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearManual}
                    disabled={busyAction !== ''}
                    className="rounded-md border border-amber-300 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-50 disabled:opacity-60"
                  >
                    Voltar para detectada
                  </button>
                )}
              </div>
            </form>
          ) : (
            <TechList
              items={manualTechnologies}
              emptyMessage="Usando a stack detectada."
              badgeClassName="bg-emerald-100 text-emerald-800"
            />
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}
    </article>
  );
}

export default ProjectCard;