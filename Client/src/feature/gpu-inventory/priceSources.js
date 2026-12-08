// Stores the server can scrape prices from (at most one link per store).
// Keep in sync with Server/src/middleware/linkAcceptorMiddleware.js
// `color` is each store's logo colour (sampled from their sites).
export const PRICE_SOURCES = [
  {
    siteName: "mdcomputers",
    label: "MD",
    color: "#E30613", // MD Computers red
    pattern: /^https?:\/\/(www\.)?mdcomputers\.in(\/|$)/i,
  },
  {
    siteName: "vishalperipherals",
    label: "Vishal",
    color: "#311D72", // Vishal Peripherals indigo
    pattern: /^https?:\/\/(www\.)?vishalperipherals\.com(\/|$)/i,
  },
];

export const LINK_SLOTS = PRICE_SOURCES.length; // one input per store

export function detectPriceSource(link) {
  const value = String(link ?? "").trim();
  if (!value) return null;
  return PRICE_SOURCES.find((source) => source.pattern.test(value)) ?? null;
}

export const emptyLinks = () => Array(LINK_SLOTS).fill("");

// Saved product links as a fixed-size list: `urls` (current schema) or `url` (older records).
export function getSavedLinks(gpu) {
  const saved = Array.isArray(gpu?.urls) ? gpu.urls : gpu?.url;
  const links = Array.isArray(saved)
    ? saved.map((ref) => String(ref?.link ?? ref?.site ?? "").trim()).filter(Boolean)
    : [];
  return [...links, ...emptyLinks()].slice(0, LINK_SLOTS);
}
