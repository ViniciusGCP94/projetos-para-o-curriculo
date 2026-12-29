'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { createAnalysis } from '@/services/analysesApi';

const MIN_JOB_LENGTH = 30;

function AnalisePage() {
  const router = useRouter();
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [noActiveProjects, setNoActiveProjects] = useState(false);

  const trimmedLength = jobDescription.trim().length;

  function resetFeedback() {
    setError('');
    setCanRetry(false);
    setNoActiveProjects(false);
  }

  async function submitAnalysis() {
    const trimmed = jobDescription.trim();

    if (trimmed.length < MIN_JOB_LENGTH) {
      setError(
        `A descrição da vaga precisa ter pelo menos ${MIN_JOB_LENGTH} caracteres.`
      );
      setCanRetry(false);
      setNoActiveProjects(false);
      return;
    }

    resetFeedback();
    setLoading(true);

    try {
      const created = await createAnalysis(trimmed);
      const analysisId = created?.id || created?.analysis?.id;

      if (!analysisId) {
        throw new Error('A análise foi criada, mas o identificador não foi retornado.');
      }

      router.push(`/resultado/${analysisId}`);
    } catch (err) {
      const message =
        err?.message || 'Não foi possível analisar a vaga. Tente novamente.';
      const lowerMessage = message.toLowerCase();
      const missingProjects =
        lowerMessage.includes('nenhum projeto') ||
        lowerMessage.includes('sem projetos') ||
        lowerMessage.includes('projeto ativo');

      setError(message);
      setNoActiveProjects(missingProjects);
      setCanRetry(
        !missingProjects && (err?.status >= 500 || err?.status === 429 || err?.status === 0)
      );
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!loading) {
      submitAnalysis();
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Nova análise
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Cole a descrição completa da vaga abaixo. A IA extrai as tecnologias
          obrigatórias e diferenciais, e o ranking dos seus projetos é calculado
          de forma determinística.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-neutral-900 p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="job-description"
                className="text-sm font-medium text-slate-50"
              >
                Descrição da vaga
              </label>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {trimmedLength} caracteres
              </span>
            </div>

            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(event) => {
                setJobDescription(event.target.value);
                resetFeedback();
              }}
              disabled={loading}
              rows={12}
              placeholder="Cole aqui os requisitos, stack desejada e diferenciais da vaga..."
              className="w-full resize-y rounded-lg border border-slate-50 bg-zinc-800 p-4 text-sm text-slate-100 placeholder:text-blue-200 transition-colors focus:bg-neutral-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-70"
            />
          </div>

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

              {noActiveProjects && (
                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 sm:self-auto"
                >
                  <span>Ir para Projetos</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}

              {canRetry && (
                <button
                  type="button"
                  onClick={submitAnalysis}
                  disabled={loading}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60 sm:self-auto"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tentar novamente</span>
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              A análise pode levar alguns segundos enquanto a IA lê os requisitos
              da vaga.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analisando vaga...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Analisar</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default AnalisePage;