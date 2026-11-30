import type { Library } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import { noop } from "es-toolkit";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { waitForScan } from "@/lib/scan";
import { failure, toasts } from "@/lib/toast";
import { client } from "@/orpc";

export function LibraryScanButton({
  library,
  ...props
}: ComponentProps<typeof Button> & { library: Library }) {
  const scan = useMutation({
    mutationFn() {
      return Promise.all([
        waitForScan(library.id),
        client.scans.create({ libraryId: library.id }),
      ]);
    },
  });

  function start() {
    toasts
      .promise(scan.mutateAsync(), {
        loading: `Scanning ${library.name}…`,
        success: `${library.name} scanned`,
        error: failure(`Could not scan ${library.name}`),
      })
      .catch(noop);
  }

  return <Button disabled={scan.isPending} onClick={start} {...props} />;
}
