import { buildChangedPayload } from "../../lib/changed-payload";
import { emptyLinks, getSavedLinks } from "../gpu-inventory/priceSources";

const text = (value) => (value == null ? "" : String(value));

export function getInitialProcessorValues(processor) {
  return {
    brand: text(typeof processor?.brand === "object" ? processor.brand?.name : processor?.brand),
    name: text(processor?.name),
    modelId: text(processor?.modelId),
    socket: text(processor?.socket?.socket_id),
    mrp_price: text(processor?.mrp_price ?? processor?.mrp),
    sale_price: text(processor?.sale_price ?? processor?.salePrice),
    cost_price: text(processor?.cost_price),
  };
}

export function getInitialProcessorLinks(processor) {
  return processor ? getSavedLinks(processor) : emptyLinks();
}

export function buildProcessorPayload(values, links, brands, sockets) {
  const brand = brands.find(
    (option) => option.name.toLowerCase() === values.brand.trim().toLowerCase(),
  );
  const socket = sockets.find((option) => String(option.socket_id) === values.socket);
  if (!brand) throw new Error("Choose a brand from the list.");
  if (!socket) throw new Error("Choose a socket from the list.");

  const payload = {
    brand: { id: brand.id, name: brand.name },
    name: values.name.trim(),
    mrp_price: Number(values.mrp_price),
    sale_price: Number(values.sale_price),
    socket: { socketName: socket.socketName, socket_id: socket.socket_id },
    modelId: values.modelId.trim(),
    urls: links.map((link) => link.trim()).filter(Boolean),
  };
  const costPrice = values.cost_price.trim();
  if (costPrice) payload.cost_price = Number(costPrice);
  return payload;
}

export function buildProcessorPatchPayload(
  values,
  links,
  brands,
  sockets,
  originalValues,
  originalLinks,
) {
  return buildChangedPayload(
    buildProcessorPayload(originalValues, originalLinks, brands, sockets),
    buildProcessorPayload(values, links, brands, sockets),
  );
}
