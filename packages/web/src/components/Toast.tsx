import { Toast as BaseToast } from "@base-ui/react/toast";
import type { FileStatus } from "@formatarr/contract";
import { X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/Button";
import { Status } from "@/components/Status";
import { toasts } from "@/lib/toast";
import { m } from "@/paraglide/messages.js";

const statuses = {
  loading: "processing",
  success: "done",
  error: "failed",
} satisfies Record<string, FileStatus>;

export function Toaster() {
  return (
    <BaseToast.Provider toastManager={toasts} limit={3}>
      <ToastList />
    </BaseToast.Provider>
  );
}

function ToastList() {
  const { toasts } = BaseToast.useToastManager();
  const ref = useRef<HTMLDivElement>(null);
  const revision = toasts
    .map((toast) => `${toast.id}:${toast.updateKey}`)
    .join();

  useLayoutEffect(() => {
    if (!revision) return;
    ref.current?.hidePopover();
    ref.current?.showPopover();
  }, [revision]);

  return (
    <BaseToast.Viewport
      ref={ref}
      popover="manual"
      className="pointer-events-auto inset-auto right-4 bottom-4 left-4 m-0 w-auto flex-col-reverse gap-2 overflow-visible border-0 bg-transparent p-0 text-fg open:flex desktop:right-6 desktop:bottom-6 desktop:left-auto desktop:w-90"
    >
      {toasts.map((toast) => (
        <BaseToast.Root
          key={toast.id}
          toast={toast}
          className="flex items-center gap-4 rounded-md border border-line bg-surface py-1 pr-1 pl-4 data-limited:hidden"
        >
          <Status
            className="min-w-0 grow"
            status={statuses[toast.type as keyof typeof statuses]}
          >
            <BaseToast.Description
              render={<span />}
              className="min-w-0 wrap-anywhere"
            />
          </Status>
          <BaseToast.Close
            render={<Button size="icon" />}
            aria-label={m.toastClose()}
          >
            <X strokeWidth={1.5} />
          </BaseToast.Close>
        </BaseToast.Root>
      ))}
    </BaseToast.Viewport>
  );
}
