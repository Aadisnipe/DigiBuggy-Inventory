import { buildChangedPayload } from "../../lib/changed-payload";
import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";

const text = (value) => (value == null ? "" : String(value));

export function getInitialPsuValues(psu) {
  return {
    brand: text(typeof psu?.brand === "object" ? psu.brand?.name : psu?.brand),
    name: text(psu?.name),
    wattage: text(psu?.wattage),
    efficiency_rating: text(psu?.efficiency_rating),
    model: text(psu?.model),
    formFactor: text(psu?.formFactor),
    modularity: text(psu?.modularity),
    mrp_price: text(psu?.mrp_price ?? psu?.mrp),
    sale_price: text(psu?.sale_price ?? psu?.salePrice),
    cost_price: text(psu?.cost_price),
  };
}

export function getInitialPsuLinks(psu) {
  return psu ? getSavedLinks(psu) : emptyLinks();
}

export function buildPsuPayload(values, links, brands) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  if (!brand) throw new Error("Choose a brand from the list.");

  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    wattage: Number(values.wattage),
    efficiency_rating: values.efficiency_rating.trim(),
    model: values.model.trim(),
    formFactor: values.formFactor.trim(),
    modularity: values.modularity.trim(),
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildPsuPatchPayload(values, links, brands, originalValues, originalLinks) {
  return buildChangedPayload(
    buildPsuPayload(originalValues, originalLinks, brands),
    buildPsuPayload(values, links, brands),
  );
}
