import type { Library } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { q } from "@/orpc";

export function LibraryScanButton({
  library,
  ...props
}: ComponentProps<typeof Button> & { library: Library }) {
  const scan = useMutation(q.scans.create.mutationOptions());

  return (
    <Button
      disabled={scan.isPending}
      onClick={() => scan.mutate({ libraryId: library.id })}
      {...props}
    />
  );
}
