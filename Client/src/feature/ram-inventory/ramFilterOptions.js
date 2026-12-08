import { makeFilterOptions } from "../../lib/inventory-filter-options";
import { RAM_DEVICE_TYPES } from "./ramFormConfig";

const fieldValue = (ram, field) => {
  const value = ram[field];
  return value == null ? "" : String(value).trim();
};

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getRamFilterOptions(rams) {
  return {
    brand: makeFilterOptions(
      rams.map((ram) => (typeof ram.brand === "object" ? ram.brand?.name : ram.brand)),
      formatBrand,
    ),
    deviceType: RAM_DEVICE_TYPES,
    ramType: makeFilterOptions(rams.map((ram) => ram.ramType?.typeName), (value) => value.toUpperCase()),
    capacity: makeFilterOptions(rams.map((ram) => ram.capacity), (value) => `${value} GB`),
    speed: makeFilterOptions(rams.map((ram) => ram.speed), (value) => `${value} MHz`),
    ramSeries: makeFilterOptions(rams.map((ram) => fieldValue(ram, "ramSeries")), (value) => value.toUpperCase()),
  };
}
