import { makeFilterOptions } from "../../lib/inventory-filter-options";
import {
  STORAGE_DEVICE_TYPES,
  STORAGE_PLACEMENTS,
  STORAGE_TYPES,
} from "./storageFormConfig";

const fieldValue = (storage, field) => {
  const value = storage[field];
  return value == null ? "" : String(value).trim();
};

function formatBrand(value) {
  return value.length <= 3
    ? value.toUpperCase()
    : value.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function getStorageFilterOptions(storages) {
  return {
    brand: makeFilterOptions(
      storages.map((storage) => (typeof storage.brand === "object" ? storage.brand?.name : storage.brand)),
      formatBrand,
    ),
    deviceType: STORAGE_DEVICE_TYPES,
    storageType: STORAGE_TYPES,
    capacity: makeFilterOptions(storages.map((storage) => fieldValue(storage, "capacity")), (value) => value.toUpperCase()),
    placement: STORAGE_PLACEMENTS,
    formFactor: makeFilterOptions(storages.map((storage) => fieldValue(storage, "formFactor")), (value) => value.toUpperCase()),
    interface: makeFilterOptions(storages.map((storage) => fieldValue(storage, "interface")), (value) => value.toUpperCase()),
  };
}
