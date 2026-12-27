'use client';

import { useCallback, useEffect, useState } from 'react';
import ProjectCard from '@/components/ProjectCard';
import ProjectForm from '@/components/ProjectForm';
import { listProjects } from '@/services/projectsApi';

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Projetos</h1>
        <p className="mt-1 text-sm text-slate-600">
          Cadastre os READMEs dos seus projetos para extrair a stack e comparar
          com as vagas.
        </p>
      </div>

      <ProjectForm onProjectSaved={handleProjectSaved} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Projetos cadastrados ({projects.length})
          </h2>
        </div>

        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Carregando projetos...
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadProjects}
              className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              Tentar de novo
            </button>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Nenhum projeto cadastrado ainda. Envie o primeiro README usando o
            formulário acima.
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="space-y-4">
            {projects.map((project) => (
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