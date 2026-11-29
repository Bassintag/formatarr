import type { Page } from "@formatarr/contract";
import { type InfiniteData, QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient();

export const infiniteOptions = {
  initialPageParam: 0,
  getNextPageParam(_last: Page<unknown>, _all: unknown, param: number) {
    return param + 1;
  },
};

export function selectItems<T>(data: InfiniteData<Page<T>>) {
  return data.pages.reduce<T[]>(
    (previous, page) => previous.concat(page.items),
    [],
  );
}
