import { buildChangedPayload } from "../../lib/changed-payload";
import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";

export const COOLER_TYPES = [
  { value: "air", label: "Air" },
  { value: "liquid", label: "Liquid" },
];

const text = (value) => (value == null ? "" : String(value));

export function getInitialCoolerValues(cooler) {
  return {
    brand: text(typeof cooler?.brand === "object" ? cooler.brand?.name : cooler?.brand),
    name: text(cooler?.name),
    variant: text(cooler?.variant),
    coolerType: text(cooler?.coolerType).toLowerCase(),
    radiator_size: text(cooler?.radiator_size),
    mrp_price: text(cooler?.mrp_price ?? cooler?.mrp),
    sale_price: text(cooler?.sale_price ?? cooler?.salePrice),
    cost_price: text(cooler?.cost_price),
  };
}

export function getInitialCoolerLinks(cooler) {
  return cooler ? getSavedLinks(cooler) : emptyLinks();
}

export function buildCoolerPayload(values, links, brands) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  if (!brand) throw new Error("Choose a brand from the list.");

  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    variant: values.variant.trim(),
    coolerType: values.coolerType,
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const radiatorSize = values.radiator_size.trim();
  if (radiatorSize) payload.radiator_size = radiatorSize;
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildCoolerPatchPayload(values, links, brands, originalValues, originalLinks) {
  return buildChangedPayload(
    buildCoolerPayload(originalValues, originalLinks, brands),
    buildCoolerPayload(values, links, brands),
  );
}
