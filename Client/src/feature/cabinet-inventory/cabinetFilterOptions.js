import { makeFilterOptions } from "../../lib/inventory-filter-options";

function brandName(brand) {
  return typeof brand === "object" ? brand?.name : brand;
}

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getCabinetFilterOptions(cabinets) {
  const radiatorSizes = cabinets.flatMap((cabinet) => cabinet.radiator_support ?? []);
  return {
    brand: makeFilterOptions(cabinets.map((item) => brandName(item.brand)), formatBrand),
    radiatorSupport: makeFilterOptions(radiatorSizes, (value) => `${value} mm`),
  };
}
