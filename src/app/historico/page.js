'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { deleteAnalysis, listAnalyses } from '@/services/analysesApi';

const SENIORITY_LABELS = {
  estagio: 'Estágio',
  trainee: 'Trainee',
  junior: 'Júnior',
  pleno: 'Pleno',
  senior: 'Sênior',
  desconhecido: 'Desconhecido',
};

function formatSeniority(value) {
  if (!value) {
    return SENIORITY_LABELS.desconhecido;
  }
  const key = String(value).toLowerCase();
  return SENIORITY_LABELS[key] || value;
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

function HistoricoPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchAnalyses() {
      setLoading(true);
      setError('');

      try {
        const result = await listAnalyses();
        const items = Array.isArray(result)
          ? result
          : Array.isArray(result?.analyses)
            ? result.analyses
            : [];

        if (!cancelled) {
          setAnalyses(items);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message || 'Não foi possível carregar o histórico de análises.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAnalyses();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDeleteConfirmed(id) {
    setError('');
    setDeletingId(id);

    try {
      await deleteAnalysis(id);
      setAnalyses((current) => current.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err?.message || 'Não foi possível apagar a análise.');
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Histórico de análises
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Consulte ou remova as vagas que você já analisou.
          </p>
        </div>

        <Link
          href="/analise"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nova análise</span>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-700/70 bg-neutral-900 py-16 text-slate-400">
          <Loader2
            className="h-6 w-6 animate-spin text-blue-400"
            aria-hidden="true"
          />
          <p className="text-sm">Carregando histórico...</p>
        </div>
      ) : analyses.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-neutral-900 p-10 text-center">
          <Clock
            className="mx-auto h-10 w-10 text-slate-500"
            aria-hidden="true"
          />
          <h2 className="font-display mt-4 text-lg font-semibold text-slate-50">
            Nenhuma análise salva ainda
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Cole a descrição de uma vaga para ranquear seus projetos e montar seu
            histórico.
          </p>
          <div className="mt-6">
            <Link
              href="/analise"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <span>Analisar primeira vaga</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-3">
          {analyses.map((item) => {
            const title = item.jobTitle || 'Vaga sem título';
            const jobType = item.roleType || 'Tipo não identificado';
            const seniorityLabel = formatSeniority(item.seniority);
            const createdAtLabel = formatDatePtBr(item.createdAt);
            const isConfirming = confirmDeleteId === item.id;
            const isDeleting = deletingId === item.id;

            return (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-neutral-900 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/resultado/${item.id}`}
                    className="font-display block truncate text-base font-semibold text-slate-50 transition-colors hover:text-blue-400"
                  >
                    {title}
                  </Link>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                    <span className="rounded-md border border-slate-600 bg-zinc-800 px-2 py-0.5 font-medium text-slate-200">
                      {jobType}
                    </span>
                    <span className="rounded-md border border-slate-600 bg-zinc-800 px-2 py-0.5 font-medium text-slate-200">
                      {seniorityLabel}
                    </span>
                    {createdAtLabel && (
                      <span className="tabular-nums text-slate-400">
                        {createdAtLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/resultado/${item.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Abrir</span>
                  </Link>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteConfirmed(item.id)}
                        disabled={isDeleting}
                        className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isDeleting ? 'Apagando...' : 'Confirmar exclusão'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isDeleting}
                        className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      disabled={deletingId !== null}
                      aria-label={`Apagar análise ${title}`}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Apagar</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default HistoricoPage;