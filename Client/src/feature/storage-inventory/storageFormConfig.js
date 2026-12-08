import { buildChangedPayload } from "../../lib/changed-payload";
import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";

export const STORAGE_DEVICE_TYPES = [
  { value: "pre-built", label: "Pre-built" },
  { value: "nuc", label: "NUC" },
  { value: "nas", label: "NAS" },
];

export const STORAGE_TYPES = [
  { value: "SSD", label: "SSD" },
  { value: "HDD", label: "HDD" },
];

export const STORAGE_PLACEMENTS = [
  { value: "internal", label: "Internal" },
  { value: "external", label: "External" },
];

const text = (value) => (value == null ? "" : String(value));

export function getInitialStorageValues(storage) {
  return {
    brand: text(typeof storage?.brand === "object" ? storage.brand?.name : storage?.brand),
    name: text(storage?.name),
    type: text(storage?.type).toLowerCase(),
    storage_type: text(storage?.storage_type).toUpperCase(),
    series: text(storage?.series),
    capacity: text(storage?.capacity),
    placement: text(storage?.placement).toLowerCase(),
    formFactor: text(storage?.formFactor),
    interface: text(storage?.interface),
    mrp_price: text(storage?.mrp_price ?? storage?.mrp),
    sale_price: text(storage?.sale_price ?? storage?.salePrice),
    cost_price: text(storage?.cost_price),
  };
}

export function getInitialStorageLinks(storage) {
  return storage ? getSavedLinks(storage) : emptyLinks();
}

export function buildStoragePayload(values, links, brands) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  if (!brand) throw new Error("Choose a brand from the list.");

  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    type: values.type,
    storage_type: values.storage_type,
    series: values.series.trim(),
    capacity: values.capacity.trim(),
    placement: values.placement,
    formFactor: values.formFactor.trim(),
    interface: values.interface.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildStoragePatchPayload(
  values,
  links,
  brands,
  originalValues,
  originalLinks,
) {
  return buildChangedPayload(
    buildStoragePayload(originalValues, originalLinks, brands),
    buildStoragePayload(values, links, brands),
  );
}
