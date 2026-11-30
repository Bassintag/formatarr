import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { useAppForm } from "@/lib/form";
import { queryClient } from "@/lib/query";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { settingsFormOptions } from "../-lib/settingsForm";

const gridClassName =
  "grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] items-start gap-4";

export function SettingsForm() {
  return (
    <Card>
      <CardHeader variant="toolbar">
        <CardTitle>{m.settingsGeneral()}</CardTitle>
      </CardHeader>
      <Suspense fallback={<SettingsFormSkeleton />}>
        <SettingsFormContent />
      </Suspense>
    </Card>
  );
}

function SettingsFormContent() {
  const settings = useSuspenseQuery(q.settings.get.queryOptions());
  const update = useMutation(
    q.settings.update.mutationOptions({
      meta: {
        successMessage: m.settingsSaved(),
        errorMessage: m.settingsSaveError(),
      },
      onSuccess() {
        return queryClient.invalidateQueries({ queryKey: q.settings.key() });
      },
    }),
  );
  const form = useAppForm({
    ...settingsFormOptions,
    defaultValues: { jobs: settings.data.jobs },
    async onSubmit({ value, formApi }) {
      await update.mutateAsync(value);
      formApi.reset();
    },
  });

  return (
    <form.AppForm>
      <form.Root>
        <CardBody className={gridClassName}>
          <form.AppField name="jobs.maxRetries">
            {(field) => (
              <field.NumberInputField label={m.settingsMaxRetries()} />
            )}
          </form.AppField>
          <form.AppField name="jobs.timeoutSeconds">
            {(field) => <field.NumberInputField label={m.settingsTimeout()} />}
          </form.AppField>
        </CardBody>
        <CardFooter>
          <form.SubmitButton>{m.settingsSave()}</form.SubmitButton>
        </CardFooter>
      </form.Root>
    </form.AppForm>
  );
}

function SettingsFormSkeleton() {
  return (
    <>
      <CardBody className={gridClassName}>
        {["retries", "timeout"].map((key) => (
          <div key={key} className="flex flex-col gap-2">
            <Skeleton className="h-5 w-32 rounded-md" />
            <Skeleton className="h-11 rounded-md" />
          </div>
        ))}
      </CardBody>
      <CardFooter>
        <Skeleton className="h-11 w-34 rounded-md" />
      </CardFooter>
    </>
  );
}
