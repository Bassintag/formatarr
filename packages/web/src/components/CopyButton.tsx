import copy from "copy-to-clipboard";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";

export function CopyButton({
  value,
  ...props
}: ComponentProps<typeof Button> & { value: string }) {
  return <Button onClick={() => void copy(value)} {...props} />;
}
