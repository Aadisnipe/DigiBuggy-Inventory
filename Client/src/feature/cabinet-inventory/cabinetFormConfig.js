import { buildChangedPayload } from "../../lib/changed-payload";
import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";

const text = (value) => (value == null ? "" : String(value));

export function parseRadiatorSupport(value) {
  return String(value ?? "")
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean)
    .map(Number);
}

export function getInitialCabinetValues(cabinet) {
  return {
    brand: text(typeof cabinet?.brand === "object" ? cabinet.brand?.name : cabinet?.brand),
    name: text(cabinet?.name),
    radiator_support: Array.isArray(cabinet?.radiator_support)
      ? cabinet.radiator_support.join(", ")
      : "",
    mrp_price: text(cabinet?.mrp_price ?? cabinet?.mrp),
    sale_price: text(cabinet?.sale_price ?? cabinet?.salePrice),
    cost_price: text(cabinet?.cost_price),
  };
}

export function getInitialCabinetLinks(cabinet) {
  return cabinet ? getSavedLinks(cabinet) : emptyLinks();
}

export function buildCabinetPayload(values, links, brands) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  if (!brand) throw new Error("Choose a brand from the list.");

  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    radiator_support: parseRadiatorSupport(values.radiator_support),
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildCabinetPatchPayload(values, links, brands, originalValues, originalLinks) {
  return buildChangedPayload(
    buildCabinetPayload(originalValues, originalLinks, brands),
    buildCabinetPayload(values, links, brands),
  );
}
