import type { Integration } from "@formatarr/contract";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/Button";
import { Status } from "@/components/Status";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { integrationTypeLabels } from "../-lib/integrationForm";
import { IntegrationDeleteButton } from "./IntegrationDeleteButton";
import { IntegrationEnabledSwitch } from "./IntegrationEnabledSwitch";
import { IntegrationUpdateButton } from "./IntegrationUpdateButton";

export function IntegrationRow({ integration }: { integration: Integration }) {
  const test = useMutation(q.integrations.test.mutationOptions());
  const type = integrationTypeLabels[integration.type];

  return (
    <div className="flex flex-row flex-wrap items-center gap-4 p-4">
      <div className="min-w-0 grow basis-55">
        <p className="font-semibold wrap-anywhere">{integration.name}</p>
        <p className="text-muted">{type}</p>
        <p className="font-mono text-data wrap-anywhere text-muted">
          {integration.baseUrl} ·{" "}
          {m.integrationKey({ key: integration.apiKey })}
        </p>
        <output>
          {test.isSuccess && (
            <Status status="done">
              {m.integrationConnected({ type, version: test.data.version })}
            </Status>
          )}
          {test.isError && (
            <Status status="failed">{m.integrationConnectionFailed()}</Status>
          )}
        </output>
      </div>
      <IntegrationEnabledSwitch integration={integration} />
      <div className="flex flex-row flex-wrap gap-2">
        <Button
          disabled={test.isPending}
          onClick={() => test.mutate({ id: integration.id })}
        >
          {m.integrationTest()}
        </Button>
        <IntegrationUpdateButton integration={integration}>
          {m.commonEdit()}
        </IntegrationUpdateButton>
        <IntegrationDeleteButton integration={integration}>
          {m.commonDelete()}
        </IntegrationDeleteButton>
      </div>
    </div>
  );
}
