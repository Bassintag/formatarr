import { useSuspenseQuery } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { Suspense } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { CopyButton } from "@/components/CopyButton";
import { Field, FieldLabel } from "@/components/Field";
import { Input } from "@/components/Input";
import { Skeleton } from "@/components/Skeleton";
import { q } from "@/orpc";
import { ApiKeyRegenerateButton } from "./ApiKeyRegenerateButton";

const rowClassName = "flex flex-row flex-wrap items-end gap-2";

export function ApiKey() {
  return (
    <Card>
      <CardHeader variant="toolbar">
        <CardTitle>API key</CardTitle>
      </CardHeader>
      <CardBody>
        <Suspense fallback={<ApiKeySkeleton />}>
          <ApiKeyContent />
        </Suspense>
      </CardBody>
    </Card>
  );
}

function ApiKeyContent() {
  const settings = useSuspenseQuery(q.settings.get.queryOptions());
  const { apiKey } = settings.data.auth;

  return (
    <div className={rowClassName}>
      <div className="flex grow basis-70 flex-row items-end gap-2">
        <Field className="min-w-0 grow">
          <FieldLabel>Key</FieldLabel>
          <Input value={apiKey} readOnly />
        </Field>
        <CopyButton
          size="icon"
          value={apiKey}
          message="API key copied"
          aria-label="Copy API key"
        >
          <Copy strokeWidth={1.5} />
        </CopyButton>
      </div>
      <ApiKeyRegenerateButton>Regenerate</ApiKeyRegenerateButton>
    </div>
  );
}

function ApiKeySkeleton() {
  return (
    <div className={rowClassName}>
      <div className="flex grow basis-70 flex-col gap-2">
        <Skeleton className="h-5 w-12 rounded-md" />
        <Skeleton className="h-11 rounded-md" />
      </div>
      <Skeleton className="h-11 w-28 rounded-md" />
    </div>
  );
}
