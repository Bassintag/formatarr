import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import {
  Placeholder,
  PlaceholderDescription,
  PlaceholderTitle,
} from "@/components/Placeholder";
import { Skeleton } from "@/components/Skeleton";
import { q } from "@/orpc";
import { m } from "@/paraglide/messages.js";
import { LibraryCard } from "./LibraryCard";

export function LibraryList() {
  return (
    <ul className="flex flex-col gap-4">
      <Suspense fallback={<LibraryListSkeleton />}>
        <LibraryListContent />
      </Suspense>
    </ul>
  );
}

function LibraryListContent() {
  const libraries = useSuspenseQuery(q.libraries.list.queryOptions());

  if (libraries.data.length === 0) {
    return (
      <Placeholder>
        <PlaceholderTitle>{m.librariesEmptyTitle()}</PlaceholderTitle>
        <PlaceholderDescription>
          {m.librariesEmptyDescription()}
        </PlaceholderDescription>
      </Placeholder>
    );
  }

  return libraries.data.map((library) => (
    <li key={library.id}>
      <LibraryCard library={library} />
    </li>
  ));
}

function LibraryListSkeleton() {
  return ["first", "second", "third"].map((key) => (
    <li key={key}>
      <Card aria-hidden="true">
        <CardHeader className="flex flex-row gap-4">
          <div className="flex min-w-0 grow flex-col justify-center gap-2">
            <Skeleton className="h-4 w-40 max-w-full rounded-md" />
            <Skeleton className="h-3 w-64 max-w-full rounded-md" />
          </div>
          <div className="flex flex-row gap-2">
            <Skeleton className="h-11 w-18 rounded-md" />
            <Skeleton className="h-11 w-18 rounded-md" />
            <Skeleton className="h-11 w-18 rounded-md" />
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-row items-center justify-between gap-4">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-5 w-16 rounded-md" />
          </div>
          <Skeleton className="h-6" />
          <div className="flex flex-row flex-wrap gap-4">
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-5 w-20 rounded-md" />
          </div>
        </CardBody>
      </Card>
    </li>
  ));
}
