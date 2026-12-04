import {
  MutationCache,
  QueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { failure, success, toasts } from "@/lib/toast";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      successMessage?: string;
      errorMessage?: string;
      invalidates?: QueryKey[];
    };
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess(_data, _variables, _result, mutation) {
      const message = mutation.meta?.successMessage;
      if (message) toasts.add(success(message));
    },
    onSettled(_data, _error, _variables, _result, mutation) {
      const keys = mutation.meta?.invalidates;
      if (!keys) return;
      return Promise.all(
        keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
    },
    onError(_error, _variables, _result, mutation) {
      const message = mutation.meta?.errorMessage;
      if (message) toasts.add(failure(message));
    },
  }),
});
