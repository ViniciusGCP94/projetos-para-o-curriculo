'use client';

import { useState } from 'react';
import { Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { deleteProject, updateProject } from '@/services/projectsApi';

const TOKEN_VARIANT_STYLES = {
  neutral: 'border-slate-200 bg-zinc-800 text-slate-50',
  raw: 'border-slate-50 bg-zinc-800 text-slate-50 font-mono',
  detected: 'border-slate-50 bg-zinc-800 text-slate-50',
  inferred: 'border-dashed border-slate-300 bg-slate-50/80 text-slate-700',
  manual: 'border-blue-300 bg-zinc-800 text-blue-300',
};

function TechTokens({
  items = [],
  variant = 'neutral',
  emptyText = 'Nenhuma tecnologia listada.',
  suffixLabel = '',
  onRemove = null,
  disabled = false,
  highlightNewAgainst = null,
}) {
  if (!items || items.length === 0) {
    return <p className="text-xs text-slate-400">{emptyText}</p>;
  }

  const baseBadgeStyle = TOKEN_VARIANT_STYLES[variant] || TOKEN_VARIANT_STYLES.neutral;
  const knownSet = Array.isArray(highlightNewAgainst)
    ? new Set(highlightNewAgainst.map((tech) => tech.toLowerCase()))
    : null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((tech, index) => {
        const isManualAdded = knownSet && !knownSet.has(tech.toLowerCase());
        const badgeStyle = isManualAdded
          ? TOKEN_VARIANT_STYLES.manual
          : baseBadgeStyle;

        return (
          <span
            key={`${tech}-${index}`}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium leading-none ${badgeStyle}`}
          >
            <span>{tech}</span>
            {suffixLabel && (
              <span className="text-[11px] font-normal text-slate-400">
                · {suffixLabel}
              </span>
            )}
            {typeof onRemove === 'function' && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemove(tech)}
                aria-label={`Remover ${tech}`}
                className="ml-0.5 cursor-pointer rounded p-0.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </span>
        );
      })}
    </div>
  );
}

function formatDatePtBr(value) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function ProjectCard({ project, onProjectUpdated, onProjectDeleted }) {
  const rawTechnologies = project.rawTechnologies || [];
  const detectedTechnologies = project.detectedTechnologies || [];
  const inferredTechnologies = project.implicitTechnologies || [];
  const manualTechnologies = project.manualTechnologies;
  const hasManualOverride = Array.isArray(manualTechnologies);

  const [newTechInput, setNewTechInput] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busyAction, setBusyAction] = useState(''); // '' | 'manual' | 'toggle' | 'delete'
  const [error, setError] = useState('');

  const isActive = project.isActive !== false;
  const displayedManual = hasManualOverride
    ? manualTechnologies
    : detectedTechnologies;
  const effectiveCount = Array.isArray(project.effectiveTechnologies)
    ? project.effectiveTechnologies.length
    : hasManualOverride
      ? manualTechnologies.length
      : detectedTechnologies.length + inferredTechnologies.length;
  const updatedAtLabel = formatDatePtBr(project.updatedAt);

  async function saveManualStack(nextList) {
    setError('');
    setBusyAction('manual');

    try {
      const updated = await updateProject(project.id, {
        manualTechnologies: nextList,
      });
      if (onProjectUpdated) {
        onProjectUpdated(updated);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível salvar a stack manual.');
    } finally {
      setBusyAction('');
    }
  }

  function handleAddManualTech(event) {
    event.preventDefault();
    const added = newTechInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (added.length === 0) {
      return;
    }

    const base = hasManualOverride ? manualTechnologies : detectedTechnologies;
    const seen = new Set(base.map((tech) => tech.toLowerCase()));
    const merged = [...base];

    for (const item of added) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }

    setNewTechInput('');
    saveManualStack(merged);
  }

  function handleRemoveManualTech(techToRemove) {
    const base = hasManualOverride ? manualTechnologies : detectedTechnologies;
    const updated = base.filter(
      (tech) => tech.toLowerCase() !== techToRemove.toLowerCase()
    );
    saveManualStack(updated);
  }

  function handleResetManualStack() {
    saveManualStack(null);
  }

  async function handleToggleActive() {
    setError('');
    setBusyAction('toggle');

    try {
      const updated = await updateProject(project.id, {
        isActive: !isActive,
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

  async function handleDeleteConfirmed() {
    setError('');
    setBusyAction('delete');

    try {
      await deleteProject(project.id);
      if (onProjectDeleted) {
        onProjectDeleted(project.id);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível apagar o projeto.');
      setConfirmDelete(false);
    } finally {
      setBusyAction('');
    }
  }

  return (
    <article
      className={`rounded-xl border p-6 transition-opacity ${
        isActive
          ? 'border-slate-200 bg-neutral-900'
          : 'border-slate-200 bg-slate-50/70 opacity-80'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="font-display truncate text-base font-semibold text-slate-50">
              {project.name}
            </h3>
            {!isActive && (
              <span className="text-xs font-medium text-slate-300">
                (Desativado)
              </span>
            )}
            {effectiveCount === 0 && (
              <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                sem stack detectada
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span>{project.sourceType === 'link' ? 'Link' : 'Arquivo'}</span>
            {updatedAtLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Atualizado em {updatedAtLabel}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              Stack em uso:{' '}
              <strong className="font-medium text-slate-300">
                {hasManualOverride ? 'Manual' : 'Detectada pela IA'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {effectiveCount} {effectiveCount === 1 ? 'efetiva' : 'efetivas'}
              {!hasManualOverride && inferredTechnologies.length > 0
                ? ` (${inferredTechnologies.length} inferida${
                    inferredTechnologies.length > 1 ? 's' : ''
                  })`
                : ''}
            </span>
            {project.sourceUrl && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="max-w-xs truncate text-blue-600 hover:underline"
                >
                  Abrir fonte
                </a>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleToggleActive}
            disabled={busyAction !== ''}
            className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isActive
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                : 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
            }`}
          >
            {busyAction === 'toggle'
              ? 'Salvando...'
              : isActive
                ? 'Desativar'
                : 'Ativar'}
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                disabled={busyAction !== ''}
                className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyAction === 'delete'
                  ? 'Apagando...'
                  : 'Confirmar exclusão'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={busyAction !== ''}
                className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={busyAction !== ''}
              aria-label={`Apagar projeto ${project.name}`}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Apagar</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 lg:grid-cols-3">
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-400">
              Lista bruta (Gemini)
            </h4>
            <span className="font-mono text-xs tabular-nums text-slate-50">
              {rawTechnologies.length}{' '}
              {rawTechnologies.length === 1 ? 'item' : 'itens'}
            </span>
          </div>
          <TechTokens
            items={rawTechnologies}
            variant="raw"
            emptyText="Nenhuma tecnologia retornada."
          />
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-400">
              Stack normalizada (IA)
            </h4>
            <span className="font-mono text-xs tabular-nums text-slate-50">
              {detectedTechnologies.length}{' '}
              {detectedTechnologies.length === 1 ? 'item' : 'itens'}
            </span>
          </div>
          <TechTokens
            items={detectedTechnologies}
            variant="detected"
            emptyText="Nenhuma tecnologia detectada no README."
          />

          {inferredTechnologies.length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <p className="mb-1.5 text-[11px] font-medium text-slate-400">
                Tecnologias implícitas na detecção
              </p>
              <TechTokens
                items={inferredTechnologies}
                variant="inferred"
                suffixLabel="inferida"
              />
            </div>
          )}
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold text-slate-400">
              Stack manual (editável)
            </h4>
            <div className="flex items-center gap-3">
              {hasManualOverride && (
                <button
                  type="button"
                  onClick={handleResetManualStack}
                  disabled={busyAction !== ''}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-400 transition-colors hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Usar detectada</span>
                </button>
              )}
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {displayedManual.length}{' '}
                {displayedManual.length === 1 ? 'item' : 'itens'}
              </span>
            </div>
          </div>

          <TechTokens
            items={displayedManual}
            variant="neutral"
            highlightNewAgainst={detectedTechnologies}
            emptyText="Stack manual vazia. Adicione tecnologias abaixo."
            onRemove={handleRemoveManualTech}
            disabled={busyAction !== ''}
          />

          <form onSubmit={handleAddManualTech} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newTechInput}
              onChange={(event) => setNewTechInput(event.target.value)}
              placeholder="Adicionar tecnologia (ex.: Docker, React)"
              aria-label={`Adicionar tecnologia em ${project.name}`}
              disabled={busyAction !== ''}
              className="min-h-[36px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={busyAction !== ''}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Adicionar</span>
            </button>
          </form>
        </div>
      </div>

      {confirmDelete && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Atenção: apagar este projeto também remove os registros dele em
          análises antigas e pode alterar resultados já salvos.
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          {error}
        </div>
      )}
    </article>
  );
}

export default ProjectCard;