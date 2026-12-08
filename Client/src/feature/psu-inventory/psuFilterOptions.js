import { makeFilterOptions } from "../../lib/inventory-filter-options";

function brandName(brand) {
  return typeof brand === "object" ? brand?.name : brand;
}

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

function fieldValue(psu, field) {
  return psu[field] == null ? "" : String(psu[field]).trim();
}

export function getPsuFilterOptions(psus) {
  return {
    brand: makeFilterOptions(psus.map((item) => brandName(item.brand)), formatBrand),
    wattage: makeFilterOptions(psus.map((item) => fieldValue(item, "wattage")), (value) => `${value} W`),
    efficiency: makeFilterOptions(psus.map((item) => fieldValue(item, "efficiency_rating")), (value) => value.toUpperCase()),
    model: makeFilterOptions(psus.map((item) => fieldValue(item, "model")), (value) => value.toUpperCase()),
    formFactor: makeFilterOptions(psus.map((item) => fieldValue(item, "formFactor")), (value) => value.toUpperCase()),
    modularity: makeFilterOptions(psus.map((item) => fieldValue(item, "modularity")), (value) => value.toUpperCase()),
  };
}
