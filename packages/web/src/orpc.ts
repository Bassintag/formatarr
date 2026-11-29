import { type ApiClient, contract, getAuthMeta } from "@formatarr/contract";
import { createORPCClient, ORPCError, onError } from "@orpc/client";
import { getProcedureContractOrThrow } from "@orpc/contract";
import { OpenAPILink } from "@orpc/openapi/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { useAuthStore } from "./hooks/useAuthStore";

export const client: ApiClient = createORPCClient(
  new OpenAPILink(contract, {
    origin: window.location.origin,
    url: "/api",
    headers(_, path) {
      const headers = new Headers();
      const procedure = getProcedureContractOrThrow(contract, path);
      const auth = getAuthMeta(procedure);
      if (auth?.kind === "user") {
        const tokens = useAuthStore.getState().tokens;
        if (tokens) {
          headers.set("authorization", `Bearer ${tokens.accessToken}`);
        }
      }
      return headers;
    },
    interceptors: [
      onError((error) => {
        if (error instanceof ORPCError && error.code === "UNAUTHORIZED") {
          useAuthStore.getState().clear();
        }
      }),
    ],
  }),
);

export const q = createTanstackQueryUtils(client);
