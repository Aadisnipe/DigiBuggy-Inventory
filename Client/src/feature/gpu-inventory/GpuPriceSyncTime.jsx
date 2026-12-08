import { useEffect, useState } from "react";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const relative = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });
const exact = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

// "just now", "5 minutes ago", "yesterday", "3 days ago", ...
function timeAgo(date, now) {
  const diff = now - date.getTime();
  if (diff < MINUTE) return "just now";
  if (diff < HOUR) return relative.format(-Math.floor(diff / MINUTE), "minute");
  if (diff < DAY) return relative.format(-Math.floor(diff / HOUR), "hour");
  if (diff < 30 * DAY) return relative.format(-Math.floor(diff / DAY), "day");
  if (diff < 365 * DAY) return relative.format(-Math.floor(diff / (30 * DAY)), "month");
  return relative.format(-Math.floor(diff / (365 * DAY)), "year");
}

// Freshness of the last sync (links are refreshed roughly every 3 days).
function freshness(date, now) {
  const age = now - date.getTime();
  if (age < DAY) return { dot: "bg-emerald-500", label: "Synced today" };
  if (age < 3 * DAY) return { dot: "bg-sky-500", label: "Synced recently" };
  return { dot: "bg-amber-500", label: "Due for a sync" };
}

// Re-render every minute so "x minutes ago" stays accurate.
function useNow(intervalMs = MINUTE) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function GpuPriceSyncTime({ value, priceChanged = false }) {
  const now = useNow();
  const date = value ? new Date(value) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-muted-foreground/40" aria-hidden="true" />
        Never synced
      </span>
    );
  }

  const { dot, label } = freshness(date, now);

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <time
        dateTime={date.toISOString()}
        title={`${label} · ${exact.format(date)}`}
        className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-foreground"
      >
        <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" />
        {timeAgo(date, now)}
      </time>
      {priceChanged && (
        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          Price changed
        </span>
      )}
    </div>
  );
}
