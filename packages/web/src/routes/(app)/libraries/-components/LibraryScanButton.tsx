import type { Library } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import { noop } from "es-toolkit";
import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { waitForScan } from "@/lib/scan";
import { failure, toasts } from "@/lib/toast";
import { client } from "@/orpc";
import { m } from "@/paraglide/messages.js";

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
        loading: m.libraryScanning({ name: library.name }),
        success: m.libraryScanned({ name: library.name }),
        error: failure(m.libraryScanError({ name: library.name })),
      })
      .catch(noop);
  }

  return <Button disabled={scan.isPending} onClick={start} {...props} />;
}
