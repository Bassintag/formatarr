import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/Button";
import {
  Placeholder,
  PlaceholderDescription,
  PlaceholderTitle,
} from "@/components/Placeholder";
import { m } from "@/paraglide/messages.js";

export function ErrorPage({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const queryReset = useQueryErrorResetBoundary();

  return (
    <Placeholder role="alert">
      <PlaceholderTitle>{m.errorTitle()}</PlaceholderTitle>
      <PlaceholderDescription>{m.errorDescription()}</PlaceholderDescription>
      <Button
        onClick={() => {
          queryReset.reset();
          reset();
          router.invalidate();
        }}
      >
        {m.errorRetry()}
      </Button>
    </Placeholder>
  );
}
