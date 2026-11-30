import type { File } from "@formatarr/contract";

export function getFileName({ path }: Pick<File, "path">) {
  return path.slice(path.lastIndexOf("/") + 1);
}
