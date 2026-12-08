import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";
import { buildChangedPayload } from "../../lib/changed-payload";

// Mirrors Server/utils/ramType.json, the list checked by compValidate.
export const RAM_TYPES = [
  { typeName: "DDR4", type_id: 1 },
  { typeName: "DDR5", type_id: 2 },
  { typeName: "DDR4 ECC SODIMM", type_id: 5 },
  { typeName: "DDR3 non-ECC SODIMM", type_id: 6 },
  { typeName: "DDR4 non-ECC", type_id: 7 },
];

export const RAM_DEVICE_TYPES = [
  { value: "pre-built", label: "Pre-built" },
  { value: "nuc", label: "NUC" },
];

export function getInitialRamValues(ram) {
  const toText = (value) => (value == null ? "" : String(value));
  return {
    brand: toText(typeof ram?.brand === "object" ? ram.brand?.name : ram?.brand),
    name: toText(ram?.name),
    type: toText(ram?.type ?? "pre-built").toLowerCase(),
    ramType: toText(ram?.ramType?.type_id),
    capacity: toText(ram?.capacity),
    speed: toText(ram?.speed),
    ramSeries: toText(ram?.ramSeries),
    mrp_price: toText(ram?.mrp_price ?? ram?.mrp),
    sale_price: toText(ram?.sale_price ?? ram?.salePrice),
    cost_price: toText(ram?.cost_price),
  };
}

export function getInitialRamLinks(ram) {
  return ram ? getSavedLinks(ram) : emptyLinks();
}

export function buildRamPayload(values, links, brands) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  const ramType = RAM_TYPES.find(
    (option) => String(option.type_id) === values.ramType,
  );
  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    type: values.type,
    ramType: { typeName: ramType.typeName, type_id: ramType.type_id },
    capacity: Number(values.capacity),
    speed: Number(values.speed),
    ramSeries: values.ramSeries.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    // The middleware converts each link string to its saved store reference.
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildRamPatchPayload(values, links, brands, originalValues, originalLinks) {
  const previousPayload = buildRamPayload(originalValues, originalLinks, brands);
  const nextPayload = buildRamPayload(values, links, brands);
  return buildChangedPayload(previousPayload, nextPayload);
}
