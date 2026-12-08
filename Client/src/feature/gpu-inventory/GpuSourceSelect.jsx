import { useState } from "react";
import { ChevronDown, LoaderCircle } from "lucide-react";

import { getUserFriendlyError } from "../../lib/user-friendly-errors";
import { sourceOptions } from "./gpuFormConfig";

export function GpuSourceSelect({ gpu, onUpdateSource, readOnly = false }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(event) {
    const source = event.target.value;
    if (source === gpu.source) return;

    setError("");
    setIsUpdating(true);

    try {
      await onUpdateSource(gpu._id, source);
    } catch (updateError) {
      setError(getUserFriendlyError(updateError));
    } finally {
      setIsUpdating(false);
    }
  }

  if (readOnly) {
    const sourceLabel =
      sourceOptions.find((option) => option.value === gpu.source)?.label
      ?? (gpu.source === "ondemand" ? "On demand" : gpu.source || "—");

    return <span className="text-sm text-muted-foreground">{sourceLabel}</span>;
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <select
          aria-label={`Source for ${gpu.name}`}
          title={
            gpu.isWebsitePage
              ? "Change inventory source"
              : "Create the website page before changing source"
          }
          value={gpu.source ?? ""}
          onChange={handleChange}
          disabled={isUpdating || !gpu.isWebsitePage}
          className="h-8 w-36 appearance-none rounded-md border border-input bg-background px-2.5 pr-7 text-sm shadow-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {!gpu.source && (
            <option value="" disabled>
              Select source
            </option>
          )}
          {gpu.source === "ondemand" && (
            <option value="ondemand" disabled>
              On demand
            </option>
          )}
          {sourceOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {isUpdating ? (
          <LoaderCircle
            className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        ) : (
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="max-w-40 whitespace-normal text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
