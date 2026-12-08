import { makeFilterOptions } from "../../lib/inventory-filter-options";
import { COOLER_TYPES } from "./coolerFormConfig";

function brandName(brand) {
  return typeof brand === "object" ? brand?.name : brand;
}

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getCoolerFilterOptions(coolers) {
  return {
    brand: makeFilterOptions(coolers.map((item) => brandName(item.brand)), formatBrand),
    variant: makeFilterOptions(coolers.map((item) => item.variant), (value) => value.toUpperCase()),
    coolerType: COOLER_TYPES,
    radiatorSize: makeFilterOptions(coolers.map((item) => item.radiator_size), (value) => `${value} mm`),
  };
}
