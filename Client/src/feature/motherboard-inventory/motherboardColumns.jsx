import { createColumnHelper } from "@tanstack/react-table";

import { GpuCompetitorPrices } from "../gpu-inventory/GpuCompetitorPrices";
import { GpuPriceInput } from "../gpu-inventory/GpuPriceInput";
import { GpuPriceSyncTime } from "../gpu-inventory/GpuPriceSyncTime";
import { GpuSourceSelect } from "../gpu-inventory/GpuSourceSelect";
import { SortableHeader } from "../gpu-inventory/SortableHeader";
import { MotherboardRowActions } from "./MotherboardRowActions";

const columnHelper = createColumnHelper();
const sortable = (label) => ({ column }) => <SortableHeader column={column}>{label}</SortableHeader>;

function brandName(brand) {
  return typeof brand === "object" ? brand?.name ?? "" : brand ?? "";
}

function motherboardDetails(motherboard) {
  return [
    brandName(motherboard.brand),
    motherboard.socket?.socketName,
    motherboard.ramType?.typeName?.toUpperCase(),
  ].filter(Boolean).join(" · ");
}

export function createMotherboardColumns({
  onUpdate,
  onUpdateSource,
  onDelete,
  onCreateWebsitePage,
  priceUpdateStatuses,
  canManage = false,
}) {
  return columnHelper.columns([
    columnHelper.accessor("name", {
      header: sortable("Product"),
      meta: { align: "left" },
      cell: ({ row, getValue }) => (
        <div className="w-60 min-w-0 whitespace-normal">
          <p className="line-clamp-2 font-medium leading-snug text-foreground" title={getValue()}>{getValue()}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{motherboardDetails(row.original)}</p>
        </div>
      ),
    }),
    columnHelper.accessor("mrp_price", {
      header: sortable("MRP"), meta: { align: "right" },
      cell: ({ row }) => <GpuPriceInput gpu={row.original} field="mrp_price" label="MRP" onUpdate={onUpdate} readOnly={!canManage} />,
    }),
    columnHelper.accessor("sale_price", {
      header: sortable("Sale price"), meta: { align: "right" },
      cell: ({ row }) => <GpuPriceInput gpu={row.original} field="sale_price" label="Sale price" onUpdate={onUpdate} readOnly={!canManage} />,
    }),
    columnHelper.accessor("cost_price", {
      header: sortable("Cost price"), meta: { align: "right" },
      cell: ({ row }) => <GpuPriceInput gpu={row.original} field="cost_price" label="Cost price" onUpdate={onUpdate} readOnly={!canManage} />,
    }),
    columnHelper.display({
      id: "competitorPrices", header: "Competitor prices", meta: { align: "right" },
      cell: ({ row }) => <GpuCompetitorPrices gpu={row.original} />,
    }),
    columnHelper.accessor("source", {
      header: "Source",
      cell: ({ row }) => <GpuSourceSelect gpu={row.original} onUpdateSource={onUpdateSource} readOnly={!canManage} />,
    }),
    columnHelper.accessor(
      (motherboard) => motherboard.priceUpdatedByLink ? new Date(motherboard.priceUpdatedByLink).getTime() : 0,
      {
        id: "lastPriceSync", header: sortable("Last price sync"), meta: { align: "left" },
        cell: ({ row }) => <GpuPriceSyncTime value={row.original.priceUpdatedByLink} priceChanged={priceUpdateStatuses[row.original._id] === "changed"} />,
      },
    ),
    canManage ? columnHelper.display({
      id: "actions", header: () => <span className="sr-only">Actions</span>, meta: { align: "right" },
      cell: ({ row }) => (
        <MotherboardRowActions
          motherboard={row.original}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onCreateWebsitePage={onCreateWebsitePage}
          canManage={canManage}
        />
      ),
    }) : null,
  ].filter(Boolean));
}
