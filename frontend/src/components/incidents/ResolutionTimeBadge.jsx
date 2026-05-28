import {
  formatResolutionDuration,
  getResolutionDurationMs,
  isResolvedIncident,
} from "@/lib/incidentWorkflow";

/**
 * Muestra el tiempo de resolución de un incidente cuando existen fechas
 * suficientes para calcularlo.
 *
 * @param {{
 *   incident: Record<string, unknown>,
 *   compact?: boolean,
 *   className?: string
 * }} props - Props del componente.
 * @returns {JSX.Element} Badge o bloque de tiempo de resolución.
 */
export default function ResolutionTimeBadge({
  incident,
  compact = false,
  className = "",
}) {
  const isResolved = isResolvedIncident(incident);
  const durationMs = getResolutionDurationMs(incident);
  const durationLabel = formatResolutionDuration(durationMs);

  if (!isResolved) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-(--border-muted) bg-(--surface-soft) px-3 py-1 text-xs font-bold text-(--text-secondary) ${className}`}
      >
        Resolución pendiente
      </span>
    );
  }

  if (durationMs === null) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-[rgba(232,93,4,0.28)] bg-[rgba(232,93,4,0.08)] px-3 py-1 text-xs font-bold text-(--status-progress) ${className}`}
      >
        Tiempo no disponible
      </span>
    );
  }

  if (compact) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] px-3 py-1 text-xs font-bold text-(--status-resolved) ${className}`}
      >
        Resuelto en {durationLabel}
      </span>
    );
  }

  return (
    <dl
      className={`rounded-md border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] p-5 ${className}`}
    >
      <div>
        <dt className="text-xs font-bold uppercase tracking-[0.16em] text-(--status-resolved)">
          Tiempo de resolución
        </dt>

        <dd className="mt-3 text-3xl font-black tracking-tight text-(--text-primary)">
          {durationLabel}
        </dd>
      </div>
    </dl>
  );
}