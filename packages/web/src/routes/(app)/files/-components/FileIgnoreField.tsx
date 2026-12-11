import type { File } from "@formatarr/contract";
import { Field, FieldLabel } from "@/components/Field";
import { m } from "@/paraglide/messages.js";
import { FileIgnoreSwitch } from "./FileIgnoreSwitch";

export function FileIgnoreField({ file }: { file: File }) {
  return (
    <Field className="border-b border-line bg-canvas px-4 py-2">
      <FieldLabel className="flex min-h-11 flex-row items-center justify-between gap-4">
        <span className="flex flex-col">
          {m.fileIgnore()}
          <span className="font-normal text-muted">{m.fileIgnoreHint()}</span>
        </span>
        <FileIgnoreSwitch file={file} />
      </FieldLabel>
    </Field>
  );
}
