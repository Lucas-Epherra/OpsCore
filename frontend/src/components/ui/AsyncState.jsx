const VARIANT_STYLES = {
  neutral: {
    container:
      "border-(--border-muted) bg-(--surface) text-(--text-secondary)",
    eyebrow: "text-(--brand-secondary)",
    title: "text-(--text-primary)",
  },
  loading: {
    container:
      "border-[rgba(65,90,119,0.22)] bg-[rgba(65,90,119,0.06)] text-(--text-secondary)",
    eyebrow: "text-(--brand-secondary)",
    title: "text-(--text-primary)",
  },
  error: {
    container:
      "border-[rgba(176,42,55,0.28)] bg-[rgba(176,42,55,0.08)] text-(--status-critical)",
    eyebrow: "text-(--status-critical)",
    title: "text-(--status-critical)",
  },
  empty: {
    container:
      "border-(--border-muted) bg-(--surface-soft) text-(--text-secondary)",
    eyebrow: "text-(--text-muted)",
    title: "text-(--text-primary)",
  },
};

/**
 * Estado visual reutilizable para loading, error y empty states.
 *
 * Mantiene consistencia visual entre pantallas y mejora accesibilidad con
 * `aria-live`, `aria-busy` y `role="alert"` cuando corresponde.
 *
 * @param {{
 *   eyebrow?: string,
 *   title: string,
 *   description?: string,
 *   variant?: "neutral" | "loading" | "error" | "empty",
 *   isBusy?: boolean,
 *   children?: React.ReactNode
 * }} props - Configuración del estado visual.
 * @returns {JSX.Element} Card de estado.
 */
export default function AsyncState({
  eyebrow,
  title,
  description,
  variant = "neutral",
  isBusy = false,
  children,
}) {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;

  return (
    <section
      className={`rounded-md border p-6 shadow-sm ${styles.container}`}
      role={variant === "error" ? "alert" : undefined}
      aria-live={variant === "error" || isBusy ? "polite" : undefined}
      aria-busy={isBusy ? "true" : undefined}
    >
      {eyebrow ? (
        <p
          className={`text-xs font-black uppercase tracking-[0.18em] ${styles.eyebrow}`}
        >
          {eyebrow}
        </p>
      ) : null}

      <h2 className={`mt-2 text-2xl font-black ${styles.title}`}>{title}</h2>

      {description ? (
        <p className="mt-3 max-w-2xl text-sm leading-6">{description}</p>
      ) : null}

      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}