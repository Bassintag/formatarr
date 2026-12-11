import { Copy } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
} from "@/components/Dialog";
import { Field, FieldLabel } from "@/components/Field";
import { Input } from "@/components/Input";
import { m } from "@/paraglide/messages.js";
import { getWorkerCommand } from "../-lib/worker";

export function WorkerTokenDialog({
  id,
  token = "",
}: {
  id: string;
  token?: string;
}) {
  const command = getWorkerCommand(token);

  return (
    <Dialog id={id} popover="manual">
      <DialogHeader>{m.workerRunTitle()}</DialogHeader>
      <DialogBody>
        <p>{m.workerTokenOnce()}</p>
        <Field>
          <FieldLabel>{m.workerToken()}</FieldLabel>
          <div className="flex flex-row gap-2">
            <Input className="min-w-0 grow" value={token} readOnly />
            <CopyButton
              size="icon"
              value={token}
              message={m.workerTokenCopied()}
              aria-label={m.workerTokenCopy()}
            >
              <Copy strokeWidth={1.5} />
            </CopyButton>
          </div>
        </Field>
        <div className="shrink-0 overflow-hidden rounded-md border border-line bg-canvas">
          <div className="flex flex-row items-center justify-between gap-2 border-b border-line bg-surface py-1 pr-1 pl-4">
            <h3 className="font-semibold text-muted">
              {m.workerCommandTitle()}
            </h3>
            <CopyButton
              value={command}
              message={m.workerCommandCopied()}
              aria-label={m.workerCommandCopy()}
            >
              <Copy strokeWidth={1.5} />
              {m.commonCopy()}
            </CopyButton>
          </div>
          <pre className="p-4 font-mono text-data wrap-anywhere whitespace-pre-wrap">
            {command}
          </pre>
        </div>
      </DialogBody>
      <DialogFooter>
        <DialogClose variant="solid">{m.workerTokenDone()}</DialogClose>
      </DialogFooter>
    </Dialog>
  );
}
