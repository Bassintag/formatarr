import type { File } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { Switch } from "@/components/Switch";
import { getFileName } from "@/lib/file";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";

export function FileIgnoreSwitch({
  file,
  ...props
}: ComponentProps<typeof Switch> & { file: File }) {
  const update = useMutation(
    q.files.update.mutationOptions({
      meta: { errorMessage: `Could not update ${getFileName(file)}` },
      onSuccess() {
        return queryClient.invalidateQueries({ queryKey: q.files.key() });
      },
    }),
  );

  return (
    <Switch
      checked={file.ignored}
      disabled={update.isPending}
      onCheckedChange={(ignored) => update.mutate({ id: file.id, ignored })}
      {...props}
    />
  );
}
