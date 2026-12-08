import { useEffect, useMemo, useState } from "react";

import api from "../services/api";

function formatBrandLabel(name) {
  return name.length <= 3
    ? name.toUpperCase()
    : name.replace(/\b\w/g, (character) => character.toUpperCase());
}

function normalizeBrandOptions(responseBody) {
  const candidates = [
    responseBody?.data?.data,
    responseBody?.data?.brands,
    responseBody?.data,
    responseBody?.brands,
  ];
  const records = candidates.find(Array.isArray) ?? [];

  return records
    .map((record) => String(record?.brand ?? record?.brandName ?? record?.name ?? "").trim())
    .filter(Boolean)
    .map((name) => ({ value: name.toLowerCase(), label: formatBrandLabel(name) }));
}

function mergeBrandOptions(masterOptions, productOptions) {
  const byValue = new Map();
  for (const option of [...masterOptions, ...productOptions]) {
    const value = String(option?.value ?? "").trim().toLowerCase();
    if (value && !byValue.has(value)) {
      byValue.set(value, { value, label: option.label || formatBrandLabel(value) });
    }
  }
  return [...byValue.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export function useBrandFilterOptions(productOptions = []) {
  const [masterOptions, setMasterOptions] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    api.get("/v1/formdata/brands", { signal: controller.signal })
      .then((result) => setMasterOptions(normalizeBrandOptions(result.data)))
      .catch(() => {
        // Keep the brands already present in the inventory available as a fallback.
      });

    return () => controller.abort();
  }, []);

  return useMemo(
    () => mergeBrandOptions(masterOptions, productOptions),
    [masterOptions, productOptions],
  );
}
