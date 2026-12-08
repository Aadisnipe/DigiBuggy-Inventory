import { buildChangedPayload } from "../../lib/changed-payload";
import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";

const text = (value) => (value == null ? "" : String(value));

export function getInitialMotherboardValues(motherboard) {
  return {
    brand: text(typeof motherboard?.brand === "object" ? motherboard.brand?.name : motherboard?.brand),
    name: text(motherboard?.name),
    socket: text(motherboard?.socket?.socket_id),
    chipset: text(motherboard?.chipset),
    ramType: text(motherboard?.ramType?.type_id),
    mrp_price: text(motherboard?.mrp_price ?? motherboard?.mrp),
    sale_price: text(motherboard?.sale_price ?? motherboard?.salePrice),
    cost_price: text(motherboard?.cost_price),
  };
}

export function getInitialMotherboardLinks(motherboard) {
  return motherboard ? getSavedLinks(motherboard) : emptyLinks();
}

export function buildMotherboardPayload(values, links, brands, sockets, ramTypes) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  const socket = sockets.find((option) => String(option.socket_id) === values.socket);
  const ramType = ramTypes.find((option) => String(option.type_id) === values.ramType);
  if (!brand) throw new Error("Choose a brand from the list.");
  if (!socket) throw new Error("Choose a socket from the list.");
  if (!ramType) throw new Error("Choose a RAM type from the list.");

  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    socket: { socketName: socket.socketName, socket_id: socket.socket_id },
    chipset: values.chipset.trim(),
    ramType: { typeName: ramType.typeName, type_id: ramType.type_id },
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildMotherboardPatchPayload(
  values,
  links,
  brands,
  sockets,
  ramTypes,
  originalValues,
  originalLinks,
) {
  return buildChangedPayload(
    buildMotherboardPayload(originalValues, originalLinks, brands, sockets, ramTypes),
    buildMotherboardPayload(values, links, brands, sockets, ramTypes),
  );
}
