import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { LoaderCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getUserFriendlyError } from "../../lib/user-friendly-errors";

export function GpuDeleteDialog({ gpu, onConfirm, productLabel = "GPU" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setError("");
    setIsDeleting(true);

    try {
      await onConfirm();
      setIsOpen(false);
    } catch (deleteError) {
      setError(getUserFriendlyError(deleteError));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) setError("");
      }}
    >
      <Dialog.Trigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${gpu.name}`}
            disabled={!gpu.isactive}
          />
        }
      >
        <Trash2 className="text-destructive" aria-hidden="true" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px]" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover p-6 text-popover-foreground shadow-xl outline-none">
          <Dialog.Title className="text-lg font-semibold">
            Delete {productLabel} permanently?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            “{gpu.name}” and its record will be permanently deleted. This
            action cannot be undone.
          </Dialog.Description>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <Dialog.Close
              render={
                <Button type="button" variant="outline" disabled={isDeleting} />
              }
            >
              Cancel
            </Dialog.Close>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : null}
              {isDeleting ? "Deleting..." : "Delete permanently"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
