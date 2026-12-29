'use client';

const BADGE_STYLES = {
  matchedRequired: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  missingRequired: 'border-red-500/40 bg-red-950/50 text-red-300',
  matchedOptional: 'border-blue-400/40 bg-blue-950/50 text-blue-300',
  missingOptional: 'border-slate-600 bg-zinc-800 text-slate-400',
};

function TechGroup({ title, items = [], variant, emptyText }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-slate-400">{title}</h4>
        <span className="font-mono text-xs tabular-nums text-slate-300">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((tech, index) => (
            <span
              key={`${tech}-${index}`}
              className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium leading-none ${
                BADGE_STYLES[variant] || BADGE_STYLES.missingOptional
              }`}
            >
              {tech}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MatchResultCard({ match, rank, passed = true }) {
  const projectName = match.projectName || match.name || 'Projeto sem nome';
  const score = Math.round(Number(match.score ?? 0));
  const explanation = match.explanation || '';

  const matchedRequired = match.matchedRequired || [];
  const missingRequired = match.missingRequired || [];
  const matchedOptional = match.matchedOptional || [];
  const missingOptional = match.missingOptional || [];

  const scoreColorClass = passed
    ? 'border-blue-500/40 bg-blue-950/60 text-blue-300'
    : 'border-slate-600 bg-zinc-800 text-slate-300';

  return (
    <article
      className={`rounded-xl border border-slate-200 bg-neutral-900 p-6 transition-opacity ${
        passed ? '' : 'opacity-85'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-slate-600 bg-zinc-800 px-1.5 font-mono text-xs font-semibold tabular-nums text-slate-200">
              #{rank}
            </span>
            <h3 className="font-display truncate text-base font-semibold text-slate-50">
              {projectName}
            </h3>
          </div>

          {explanation && (
            <p className="mt-2 text-sm text-slate-300">{explanation}</p>
          )}
        </div>

        <div
          className={`flex shrink-0 items-baseline gap-1 self-start rounded-lg border px-3.5 py-2 ${scoreColorClass}`}
        >
          <span className="font-mono text-2xl font-bold leading-none tabular-nums">
            {score}
          </span>
          <span className="text-xs font-medium opacity-80">pts</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-700/60 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <TechGroup
          title="Obrigatórias cobertas"
          items={matchedRequired}
          variant="matchedRequired"
          emptyText="Nenhuma obrigatória coberta."
        />

        <TechGroup
          title="Obrigatórias faltantes"
          items={missingRequired}
          variant="missingRequired"
          emptyText="Nenhuma obrigatória faltando."
        />

        <TechGroup
          title="Diferenciais cobertos"
          items={matchedOptional}
          variant="matchedOptional"
          emptyText="Nenhum diferencial coberto."
        />

        <TechGroup
          title="Diferenciais faltantes"
          items={missingOptional}
          variant="missingOptional"
          emptyText="Nenhum diferencial faltando."
        />
      </div>
    </article>
  );
}

export default MatchResultCard;