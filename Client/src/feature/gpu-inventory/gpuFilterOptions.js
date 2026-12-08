import { makeFilterOptions } from "../../lib/inventory-filter-options";

const fieldValue = (gpu, field) => {
  const value = gpu[field];
  return value == null ? "" : String(value).trim();
};

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getFilterOptions(gpus) {
  return {
    brand: makeFilterOptions(
      gpus.map((gpu) => (typeof gpu.brand === "object" ? gpu.brand?.name : gpu.brand)),
      formatBrand,
    ),
    chipset: makeFilterOptions(gpus.map((gpu) => fieldValue(gpu, "chipset")), (value) => value.toUpperCase()),
    memorySize: makeFilterOptions(gpus.map((gpu) => fieldValue(gpu, "memory_size")), (value) => `${value} GB`),
    memoryType: makeFilterOptions(gpus.map((gpu) => fieldValue(gpu, "memory_type")), (value) => value.toUpperCase()),
    edition: makeFilterOptions(gpus.map((gpu) => fieldValue(gpu, "edition")), (value) => value.toUpperCase()),
    cardLineUp: makeFilterOptions(gpus.map((gpu) => fieldValue(gpu, "cardLineUp")), (value) => value.toUpperCase()),
  };
}
