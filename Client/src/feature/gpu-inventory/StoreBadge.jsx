// Small badge in the store's logo colour ("MD" red, "Vishal" indigo).
// White text on a solid fill stays readable in light and dark mode.
export function StoreBadge({ source, href, className = "" }) {
  const classes = `inline-flex h-5 min-w-12 items-center justify-center rounded px-1.5 text-[11px] font-semibold leading-none text-white dark:ring-1 dark:ring-white/20 ${className}`;
  const style = { backgroundColor: source.color };

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        title={`Open on ${source.label}`}
        style={style}
        className={`${classes} transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50`}
      >
        {source.label}
      </a>
    );
  }

  return (
    <span style={style} className={classes}>
      {source.label}
    </span>
  );
}
