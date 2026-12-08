import { makeFilterOptions } from "../../lib/inventory-filter-options";

function brandName(brand) {
  return typeof brand === "object" ? brand?.name : brand;
}

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getMotherboardFilterOptions(motherboards) {
  return {
    brand: makeFilterOptions(motherboards.map((item) => brandName(item.brand)), formatBrand),
    socket: makeFilterOptions(motherboards.map((item) => item.socket?.socketName), (value) => value.toUpperCase()),
    chipset: makeFilterOptions(motherboards.map((item) => item.chipset), (value) => value.toUpperCase()),
    ramType: makeFilterOptions(motherboards.map((item) => item.ramType?.typeName), (value) => value.toUpperCase()),
  };
}
