import copy from "copy-to-clipboard";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { failure, success, toasts } from "@/lib/toast";

export function CopyButton({
  value,
  message,
  ...props
}: ComponentProps<typeof Button> & { value: string; message: string }) {
  async function copyValue() {
    const copied = await copy(value);
    toasts.add(copied ? success(message) : failure("Could not copy"));
  }

  return <Button onClick={() => void copyValue()} {...props} />;
}
