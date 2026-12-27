'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, FolderOpen, Search } from 'lucide-react';
import ProjectCard from '@/components/ProjectCard';
import ProjectForm from '@/components/ProjectForm';
import { listProjects } from '@/services/projectsApi';

function getEffectiveTechs(project) {
  if (Array.isArray(project.effectiveTechnologies)) {
    return project.effectiveTechnologies;
  }
  if (Array.isArray(project.manualTechnologies)) {
    return project.manualTechnologies;
  }
  return [
    ...(project.detectedTechnologies || []),
    ...(project.implicitTechnologies || []),
  ];
}

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  const loadProjects = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await listProjects();
      const items = Array.isArray(data) ? data : data?.projects || [];
      setProjects(items);
    } catch (err) {
      setError(err?.message || 'Não foi possível carregar os projetos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitial() {
      try {
        const data = await listProjects();
        if (cancelled) return;
        const items = Array.isArray(data) ? data : data?.projects || [];
        setProjects(items);
        setError('');
      } catch (err) {
        if (cancelled) return;
        setError(err?.message || 'Não foi possível carregar os projetos.');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeCount = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.isActive !== false && getEffectiveTechs(project).length > 0
      ).length,
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return projects.filter((project) => {
      const isActive = project.isActive !== false;
      if (statusFilter === 'active' && !isActive) {
        return false;
      }
      if (statusFilter === 'inactive' && isActive) {
        return false;
      }
      if (!query) {
        return true;
      }
      const inName = (project.name || '').toLowerCase().includes(query);
      const inStack = getEffectiveTechs(project).some((tech) =>
        tech.toLowerCase().includes(query)
      );
      return inName || inStack;
    });
  }, [projects, searchTerm, statusFilter]);

  function handleProjectSaved() {
    loadProjects();
  }

  function handleProjectUpdated(updated) {
    const project = updated?.project || updated;
    if (!project?.id) {
      loadProjects();
      return;
    }

    setProjects((prev) =>
      prev.map((item) => (item.id === project.id ? project : item))
    );
  }

  function handleProjectDeleted(deletedId) {
    setProjects((prev) => prev.filter((item) => item.id !== deletedId));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50">
            Projetos do portfólio
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Cadastre seus projetos pelo README e compare a stack detectada com
            sua edição manual.
          </p>
        </div>

        {activeCount > 0 && (
          <Link
            href="/analise"
            className="inline-flex min-h-[40px] items-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:self-auto"
          >
            <span className="tabular-nums">
              Analisar vaga ({activeCount}{' '}
              {activeCount === 1 ? 'projeto ativo' : 'projetos ativos'})
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      <ProjectForm onProjectSaved={handleProjectSaved} />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-base font-semibold text-slate-50">
              Projetos salvos
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {projects.length}{' '}
              {projects.length === 1 ? 'projeto' : 'projetos'}
            </span>
          </div>

          {!loading && !error && projects.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Filtrar por nome ou stack..."
                  aria-label="Filtrar projetos"
                  className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-56"
                />
              </div>

              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'active', label: 'Ativos' },
                  { id: 'inactive', label: 'Desativados' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      statusFilter === opt.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Carregando projetos...
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadProjects}
              className="cursor-pointer rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <FolderOpen
              className="mx-auto h-8 w-8 text-slate-400"
              aria-hidden="true"
            />
            <h3 className="font-display mt-3 text-base font-semibold text-slate-900">
              Nenhum projeto cadastrado ainda
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Envie o README.md ou cole o link de um repositório acima para
              extrair automaticamente as tecnologias.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          projects.length > 0 &&
          filteredProjects.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
              <p className="text-sm text-slate-600">
                Nenhum projeto encontrado para esse filtro.
              </p>
            </div>
          )}

        {!loading && !error && filteredProjects.length > 0 && (
          <div className="space-y-4">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onProjectUpdated={handleProjectUpdated}
                onProjectDeleted={handleProjectDeleted}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProjectsPage;