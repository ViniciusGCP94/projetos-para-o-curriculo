'use client';

import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  XCircle,
} from 'lucide-react';
import MatchResultCard from '@/components/MatchResultCard';
import { getAnalysisById } from '@/services/analysesApi';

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

function StackChips({ items = [], variant = 'required', emptyText }) {
  const styles =
    variant === 'required'
      ? 'border-blue-400/40 bg-blue-950/60 text-blue-300'
      : 'border-slate-600 bg-zinc-800 text-slate-300';

  if (items.length === 0) {
    return <p className="text-xs text-slate-500">{emptyText}</p>;
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((tech, index) => (
        <span
          key={`${tech}-${index}`}
          className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium leading-none ${styles}`}
        >
          {tech}
        </span>
      ))}
    </div>
  );
}

function ResultadoPage({ params }) {
  const { id } = use(params);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadAnalysis() {
      setLoading(true);
      setError('');
      setNotFound(false);

      try {
        const result = await getAnalysisById(id);
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }
        if (err?.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err?.message || 'Não foi possível carregar o resultado da análise.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (id) {
      loadAnalysis();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-blue-400" aria-hidden="true" />
          <p className="text-sm">Carregando resultado da análise...</p>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-neutral-900 p-8 text-center">
          <AlertCircle
            className="mx-auto h-10 w-10 text-amber-400"
            aria-hidden="true"
          />
          <h1 className="font-display mt-4 text-xl font-bold text-slate-50">
            Análise não encontrada
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Essa análise não existe ou foi removida do histórico.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/historico"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Ir para o histórico</span>
            </Link>
            <Link
              href="/analise"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <span>Nova análise</span>
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
          <div className="mt-4">
            <Link
              href="/historico"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voltar ao histórico</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const analysis = data?.analysis || data || {};
  const matches = Array.isArray(data?.ranking)
    ? data.ranking
    : Array.isArray(data?.matches)
      ? data.matches
      : [];
  const projectsWithoutStack = Array.isArray(data?.projectsWithoutStack)
    ? data.projectsWithoutStack
    : Array.isArray(analysis.projectsWithoutStack)
      ? analysis.projectsWithoutStack
      : [];

  const title = analysis.jobTitle || 'Vaga sem título';
  const jobType = analysis.roleType || 'Tipo não identificado';
  const seniorityLabel = formatSeniority(analysis.seniority);
  const createdAtLabel = formatDatePtBr(analysis.createdAt);

  const requiredTechnologies = analysis.requiredTechnologies || [];
  const optionalTechnologies = analysis.optionalTechnologies || [];

  const sortedMatches = [...matches].sort((a, b) => {
    const rankA = a.rank ?? a.position ?? Number.MAX_SAFE_INTEGER;
    const rankB = b.rank ?? b.position ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) {
      return rankA - rankB;
    }
    return Number(b.score ?? 0) - Number(a.score ?? 0);
  });

  const passedMatches = sortedMatches.filter((item) => item.passedFilter === true);
  const failedMatches = sortedMatches.filter((item) => item.passedFilter !== true);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/historico"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar ao histórico</span>
        </Link>

        <Link
          href="/analise"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
        >
          <span>Analisar outra vaga</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-neutral-900 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              {title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="rounded-md border border-slate-600 bg-zinc-800 px-2.5 py-1 font-medium text-slate-200">
                {jobType}
              </span>
              <span className="rounded-md border border-slate-600 bg-zinc-800 px-2.5 py-1 font-medium text-slate-200">
                {seniorityLabel}
              </span>
              {createdAtLabel && (
                <span className="tabular-nums text-slate-400">
                  Analisada em {createdAtLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 border-t border-slate-700/60 pt-5 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-400">
                Tecnologias obrigatórias
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-300">
                {requiredTechnologies.length}
              </span>
            </div>
            <StackChips
              items={requiredTechnologies}
              variant="required"
              emptyText="Nenhuma tecnologia obrigatória identificada."
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-400">
                Diferenciais
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-300">
                {optionalTechnologies.length}
              </span>
            </div>
            <StackChips
              items={optionalTechnologies}
              variant="optional"
              emptyText="Nenhum diferencial identificado."
            />
          </div>
        </div>
      </section>

      <section className="mt-8 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-5 w-5 text-emerald-400"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-semibold text-slate-50">
              Passam no filtro ({passedMatches.length})
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Critério: cobre pelo menos 50% das obrigatórias
          </p>
        </div>

        {passedMatches.length === 0 ? (
          <div className="rounded-xl border border-slate-700/70 bg-neutral-900 p-6 text-sm text-slate-400">
            Nenhum projeto ativo atingiu o mínimo de 50% das tecnologias
            obrigatórias desta vaga.
          </div>
        ) : (
          <div className="space-y-4">
            {passedMatches.map((match, index) => (
              <MatchResultCard
                key={match.id || match.projectId || `passed-${index}`}
                match={match}
                rank={match.rank ?? match.position ?? index + 1}
                passed
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10 space-y-4">
        <div className="flex items-center gap-2">
          <XCircle className="h-5 w-5 text-slate-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-slate-50">
            Não passam no filtro ({failedMatches.length})
          </h2>
        </div>

        {failedMatches.length === 0 ? (
          <div className="rounded-xl border border-slate-700/70 bg-neutral-900 p-6 text-sm text-slate-400">
            Todos os projetos ranqueados passaram no filtro.
          </div>
        ) : (
          <div className="space-y-4">
            {failedMatches.map((match, index) => (
              <MatchResultCard
                key={match.id || match.projectId || `failed-${index}`}
                match={match}
                rank={match.rank ?? match.position ?? passedMatches.length + index + 1}
                passed={false}
              />
            ))}
          </div>
        )}
      </section>

      {projectsWithoutStack.length > 0 && (
        <section className="mt-10 rounded-xl border border-amber-500/40 bg-neutral-900 p-6">
          <h2 className="font-display text-base font-semibold text-amber-300">
            Projetos sem stack detectada ({projectsWithoutStack.length})
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Estes projetos estavam ativos, mas não entraram no ranking porque não
            tinham tecnologias efetivas cadastradas.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {projectsWithoutStack.map((project, index) => (
              <span
                key={project.id || `no-stack-${index}`}
                className="rounded-md border border-amber-500/30 bg-amber-950/40 px-2.5 py-1 text-xs font-medium text-amber-200"
              >
                {project.name || project}
              </span>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default ResultadoPage;