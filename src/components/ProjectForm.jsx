'use client';

import { useRef, useState } from 'react';
import { upsertProject } from '@/services/projectsApi';
import { fetchReadmeFromUrl, readReadmeFile } from '@/services/readmeSource';

function ProjectForm({ onProjectSaved }) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState('file'); // 'file' | 'url'
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const fileInputRef = useRef(null);

  function resetFeedback() {
    setError('');
    setSuccess('');
    setCanRetry(false);
  }

  function handleModeChange(nextMode) {
    setMode(nextMode);
    resetFeedback();
  }

  function handleFileChange(event) {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    resetFeedback();
  }

  async function submitProject() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Informe o nome do projeto.');
      return;
    }

    resetFeedback();
    setLoading(true);

    try {
      let readmeText = '';
      let sourceUrl = null;

      if (mode === 'file') {
        readmeText = await readReadmeFile(file);
      } else {
        const fetched = await fetchReadmeFromUrl(url);
        readmeText = fetched.readmeText;
        sourceUrl = fetched.sourceUrl;
      }

      const saved = await upsertProject({
        name: trimmedName,
        readmeText,
        sourceUrl,
      });

      setName('');
      setFile(null);
      setUrl('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setSuccess(`Projeto "${trimmedName}" salvo com sucesso.`);
      if (onProjectSaved) {
        onProjectSaved(saved);
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível salvar o projeto.');
      setCanRetry(Boolean(err?.status >= 500 || err?.status === 429));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitProject();
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Adicionar projeto</h2>
      <p className="mt-1 text-sm text-slate-600">
        Envie o README em arquivo (.md ou .txt) ou informe o link. Se o nome ou o
        link já existir, o projeto será atualizado.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="project-name"
            className="block text-sm font-medium text-slate-700"
          >
            Nome do projeto *
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              resetFeedback();
            }}
            placeholder="Ex.: Arena do Gol"
            required
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700">
            Origem do README
          </span>
          <div className="mt-2 inline-flex rounded-md border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('file')}
              className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'file'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Arquivo (.md / .txt)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('url')}
              className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'url'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Link do README
            </button>
          </div>
        </div>

        {mode === 'file' ? (
          <div>
            <label
              htmlFor="readme-file"
              className="block text-sm font-medium text-slate-700"
            >
              Arquivo do README
            </label>
            <input
              ref={fileInputRef}
              id="readme-file"
              type="file"
              accept=".md,.txt,text/markdown,text/plain"
              onChange={handleFileChange}
              className="mt-1 block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-slate-800"
            />
          </div>
        ) : (
          <div>
            <label
              htmlFor="readme-url"
              className="block text-sm font-medium text-slate-700"
            >
              Link do README
            </label>
            <input
              id="readme-url"
              type="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                resetFeedback();
              }}
              placeholder="https://github.com/usuario/repositorio/blob/main/README.md"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            <p className="mt-1 text-xs text-slate-500">
              Links github.com/.../blob/... são convertidos automaticamente para raw.
            </p>
          </div>
        )}

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <span>{error}</span>
            {canRetry && (
              <button
                type="button"
                onClick={submitProject}
                disabled={loading}
                className="rounded border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
              >
                Tentar de novo
              </button>
            )}
          </div>
        )}

        {success && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Analisando e salvando...' : 'Salvar projeto'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default ProjectForm;