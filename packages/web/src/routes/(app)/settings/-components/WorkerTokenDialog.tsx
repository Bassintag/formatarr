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
        <div className="flex flex-col items-start gap-2">
          <h3 className="font-display text-heading">
            {m.workerCommandTitle()}
          </h3>
          <pre className="self-stretch rounded-md border border-line bg-canvas p-4 font-mono text-data wrap-anywhere whitespace-pre-wrap">
            {command}
          </pre>
          <CopyButton value={command} message={m.workerCommandCopied()}>
            {m.workerCommandCopy()}
          </CopyButton>
        </div>
      </DialogBody>
      <DialogFooter>
        <DialogClose variant="solid">{m.workerTokenDone()}</DialogClose>
      </DialogFooter>
    </Dialog>
  );
}
