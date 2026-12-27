'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Link as LinkIcon,
  Loader2,
  RefreshCw,
  Upload,
} from 'lucide-react';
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

    if (mode === 'file' && !file) {
      setError('Selecione um arquivo README (.md ou .txt).');
      return;
    }

    if (mode === 'url' && !url.trim()) {
      setError('Cole o link do README.');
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
        sourceType: mode === 'file' ? 'upload' : 'link',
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
    if (!loading) {
      submitProject();
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-neutral-900 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-50">
            Adicionar projeto
          </h2>
          <p className="mt-0.5 text-sm text-slate-400">
            Envie o arquivo README.md ou cole o link direto para extrair as
            tecnologias usadas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Origem do README"
          className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'file'}
            onClick={() => handleModeChange('file')}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'file'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enviar arquivo</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => handleModeChange('url')}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'url'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Colar link do README</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === 'file' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="readme-file"
                className="mb-1.5 block text-sm font-medium text-slate-400"
              >
                Arquivo README (.md ou .txt)
              </label>
              <label
                htmlFor="readme-file"
                className="group flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm transition-colors hover:border-blue-400 hover:bg-blue-50/10"
              >
                <span className="flex items-center gap-2 truncate text-slate-400">
                  <FileText
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {file ? file.name : 'Escolher arquivo README.md ou .txt'}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-blue-600 group-hover:text-blue-400">
                  Procurar
                </span>
              </label>
              <input
                ref={fileInputRef}
                id="readme-file"
                type="file"
                accept=".md,.txt,text/markdown,text/plain"
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>

            <div>
              <label
                htmlFor="project-name"
                className="mb-1.5 block text-sm font-medium text-slate-400"
              >
                Nome do projeto <span className="text-red-600">*</span>
              </label>
              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  resetFeedback();
                }}
                placeholder="Ex.: API de Pedidos em Node"
                required
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="readme-url"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                URL do README
              </label>
              <input
                id="readme-url"
                type="url"
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value);
                  resetFeedback();
                }}
                placeholder="https://github.com/usuario/repo/blob/main/README.md"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="project-name"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                Nome do projeto <span className="text-red-600">*</span>
              </label>
              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  resetFeedback();
                }}
                placeholder="Ex.: API de Pedidos em Node"
                required
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {canRetry && (
              <button
                type="button"
                onClick={submitProject}
                disabled={loading}
                className="inline-flex cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60 sm:self-auto"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tentar novamente</span>
              </button>
            )}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span>{success}</span>
          </div>
        )}

        <div className="flex items-center justify-end pt-1">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {loading ? 'Analisando e salvando...' : 'Salvar e extrair stack'}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default ProjectForm;