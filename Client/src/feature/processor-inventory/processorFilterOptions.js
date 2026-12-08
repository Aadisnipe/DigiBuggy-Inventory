import { makeFilterOptions } from "../../lib/inventory-filter-options";

function brandName(brand) {
  return typeof brand === "object" ? brand?.name : brand;
}

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getProcessorFilterOptions(processors) {
  return {
    brand: makeFilterOptions(processors.map((item) => brandName(item.brand)), formatBrand),
    modelId: makeFilterOptions(processors.map((item) => item.modelId), (value) => value.toUpperCase()),
    socket: makeFilterOptions(processors.map((item) => item.socket?.socketName), (value) => value.toUpperCase()),
  };
}
