import { contract, getAuthMeta, type Tokens } from "@formatarr/contract";
import { createORPCClient, ORPCError, onError } from "@orpc/client";
import {
  RetryLinkPlugin,
  type RetryLinkPluginContext,
} from "@orpc/client/plugins";
import {
  type ContractRouterClient,
  getProcedureContractOrThrow,
} from "@orpc/contract";
import { OpenAPILink } from "@orpc/openapi/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { differenceInSeconds, fromUnixTime } from "date-fns";
import { jwtDecode } from "jwt-decode";
import { useAuthStore } from "./hooks/useAuthStore";

const EXPIRY_MARGIN_SECONDS = 10;

let pendingRefresh: Promise<Tokens> | undefined;

function refreshTokens(refreshToken: string) {
  pendingRefresh ??= client.auth
    .refresh({ refreshToken })
    .then((tokens) => {
      useAuthStore.getState().setTokens(tokens);
      return tokens;
    })
    .finally(() => {
      pendingRefresh = undefined;
    });
  return pendingRefresh;
}

async function getAccessToken() {
  const { tokens } = useAuthStore.getState();
  if (!tokens) return;

  const { exp = 0 } = jwtDecode(tokens.accessToken);
  const remaining = differenceInSeconds(fromUnixTime(exp), new Date());
  if (remaining > EXPIRY_MARGIN_SECONDS) return tokens.accessToken;

  const next = await refreshTokens(tokens.refreshToken);
  return next.accessToken;
}

export const client: ContractRouterClient<
  typeof contract,
  RetryLinkPluginContext
> = createORPCClient(
  new OpenAPILink<RetryLinkPluginContext>(contract, {
    origin: window.location.origin,
    url: "/api",
    async headers(_, path) {
      const headers = new Headers();
      const procedure = getProcedureContractOrThrow(contract, path);
      const auth = getAuthMeta(procedure);
      if (auth?.kind === "user" || auth?.kind === "userOrWorker") {
        const accessToken = await getAccessToken();
        if (accessToken) {
          headers.set("authorization", `Bearer ${accessToken}`);
        }
      }
      return headers;
    },
    plugins: [new RetryLinkPlugin()],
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
