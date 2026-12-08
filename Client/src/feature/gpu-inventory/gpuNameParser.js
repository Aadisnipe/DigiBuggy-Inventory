// Reads brand, chipset, memory size, memory type and edition out of a GPU
// product name, e.g.
//   "MSI GeForce RTX 5060 Ti Ventus 2X OC 8GB GDDR7 Graphics Card"
//   "Sapphire Pulse AMD Radeon RX 7600 XT 16GB GDDR6"
//   "Intel Arc B580 Limited Edition 12GB GDDR6"
// Every value is matched against the form's option lists, so only values the
// form accepts are returned. Anything not found is left out.

// Chipset patterns per GPU maker. Each returns a normalized key like "rtx5060ti".
const CHIPSET_PATTERNS = [
  // NVIDIA: RTX 5060 Ti, RTX 4070 Ti Super, GTX 1650, GT 1030, RTX A4000, RTX PRO 5000
  /\b(rtx\s*pro|rtx|gtx|gt)\s*(a?\d{3,4})\s*(ti\s*super|ti|super)?(?![\w])/i,
  // NVIDIA workstation: Quadro T1000, NVS 510
  /\b(quadro\s*t?|nvs\s*)(\d{3,4})()(?![\w])/i,
  // AMD: RX 7600, RX 7900 XTX, RX 9060 XT, RX 7900 GRE
  /\b(rx)\s*(\d{3,4})\s*(xtx|xt|gre)?(?![\w])/i,
  // Intel: Arc B580, Arc A750, Arc 380, Arc Pro B60
  /\b(arc\s*pro|arc)\s*([ab]?\d{2,3})()(?![\w])/i,
];

// Chip makers also appear in the brand list; prefer the card maker (MSI, Sapphire...).
const CHIP_MAKERS = new Set(["nvidia", "amd", "intel"]);

const squash = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/\b(radeon|geforce|nvidia|amd|intel)\b/g, "")
    .replace(/[^a-z0-9]/g, "");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (name, word) =>
  new RegExp(`(^|[^a-z0-9])${escapeRegex(word.toLowerCase())}([^a-z0-9]|$)`).test(name);

function findBrand(name, brands) {
  const found = brands
    .filter((brand) => brand?.name && hasWord(name, brand.name.trim()))
    .sort((a, b) => b.name.length - a.name.length); // longest wins ("Cooler Master" > "Cooler")
  return (
    found.find((brand) => !CHIP_MAKERS.has(brand.name.toLowerCase())) ?? found[0]
  )?.name;
}

function findChipset(name, chipsets) {
  for (const pattern of CHIPSET_PATTERNS) {
    const match = name.match(pattern);
    if (!match) continue;
    const key = squash(match.slice(1).join(""));
    // Exact model first; then without the series letter ("Arc A750" -> "ARC 750")
    const keys = [key, key.replace(/^(arc)[ab](?=\d)/, "$1")];
    for (const k of keys) {
      const option = chipsets.find((chip) => squash(chip) === k);
      if (option) return option;
    }
  }
  return undefined;
}

function findMemorySize(name, sizes) {
  // "8GB", "8 GB", "16G"
  for (const [, size] of name.matchAll(/(\d{1,3})\s*gb?(?![a-z0-9])/gi)) {
    const option = sizes.find((s) => String(s) === String(Number(size)));
    if (option) return option;
  }
  return undefined;
}

function findMemoryType(name, types) {
  const match = name.match(/\b(g?ddr\d+x?)\b/i);
  if (!match) return undefined;
  const wanted = match[1].toLowerCase();
  return types.find((t) => t.toLowerCase() === wanted);
}

function findEdition(name, editions) {
  const has = (word) => hasWord(name, word);
  const wanted =
    has("oc plus") ? "oc plus"
    : has("lhr") && has("oc") ? "lhr + oc"
    : has("lhr") ? "lhr"
    : has("oc") ? "oc"
    : null;
  return wanted ? editions.find((e) => e.toLowerCase() === wanted) : undefined;
}

// options: { brand: [{id, name}], chipset: [], memory_size: [], memory_type: [], edition: [] }
export function parseGpuName(rawName, options) {
  const name = ` ${String(rawName ?? "").toLowerCase()} `;
  if (!name.trim()) return {};

  const parsed = {
    brand: findBrand(name, options.brand ?? []),
    chipset: findChipset(name, options.chipset ?? []),
    memory_size: findMemorySize(name, options.memory_size ?? []),
    memory_type: findMemoryType(name, options.memory_type ?? []),
    edition: findEdition(name, options.edition ?? []),
  };
  return Object.fromEntries(Object.entries(parsed).filter(([, value]) => value));
}
