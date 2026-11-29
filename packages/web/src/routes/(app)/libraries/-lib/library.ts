import type { Library } from "@formatarr/contract";

export function getLibraryTotal(library: Library) {
  return Object.values(library.fileCounts).reduce<number>((p, v) => p + v, 0);
}
