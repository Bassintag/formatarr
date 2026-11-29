import type { ListFilesInput } from "@formatarr/contract";
import { useSuspenseQueries } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Suspense, useDeferredValue } from "react";
import { Card } from "@/components/Card";
import { Pagination } from "@/components/Pagination";
import {
  Placeholder,
  PlaceholderDescription,
  PlaceholderTitle,
} from "@/components/Placeholder";
import { Skeleton } from "@/components/Skeleton";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { q } from "@/orpc";
import { FileRow, fileRowVariants } from "./FileRow";

const PAGE_SIZE = 50;

const Route = getRouteApi("/(app)/files");

export function FileList() {
  const search = useDeferredValue(Route.useSearch());

  return (
    <Suspense fallback={<FileListSkeleton />}>
      <FileListContent search={search} />
    </Suspense>
  );
}

function FileListContent({
  search,
}: {
  search: Omit<ListFilesInput, "pageSize">;
}) {
  const navigate = Route.useNavigate();
  const [files, libraries] = useSuspenseQueries({
    queries: [
      q.files.list.queryOptions({
        input: { ...search, pageSize: PAGE_SIZE },
      }),
      q.libraries.list.queryOptions(),
    ],
  });
  const { items, total } = files.data;

  if (items.length === 0) {
    return (
      <Placeholder>
        <PlaceholderTitle>No files found</PlaceholderTitle>
        <PlaceholderDescription>
          Change the filters, or scan a library to find its media files.
        </PlaceholderDescription>
      </Placeholder>
    );
  }

  const libraryNames = new Map(
    libraries.data.map(({ id, name }) => [id, name]),
  );
  const offset = search.page * PAGE_SIZE;

  function goToPage(page: number) {
    navigate({ search: (previous) => ({ ...previous, page }) });
  }

  return (
    <>
      <Card aria-label="Files">
        <div
          aria-hidden="true"
          className={cn(
            fileRowVariants(),
            "min-h-11 text-muted max-desktop:hidden",
          )}
        >
          <span>File</span>
          <span>Format</span>
          <span>Size</span>
          <span>Status</span>
          <span>Ignore</span>
        </div>
        <ul>
          {items.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              libraryName={libraryNames.get(file.libraryId) ?? ""}
            />
          ))}
        </ul>
      </Card>
      <Pagination
        page={search.page}
        hasNext={offset + items.length < total}
        onPageChange={goToPage}
      >
        {formatNumber(offset + 1)}–{formatNumber(offset + items.length)} of{" "}
        {formatNumber(total)} files
      </Pagination>
    </>
  );
}

function FileListSkeleton() {
  return (
    <Card aria-hidden="true">
      {["first", "second", "third", "fourth", "fifth"].map((key) => (
        <div key={key} className={fileRowVariants()}>
          <div className="flex min-h-11 flex-col justify-center gap-2 max-desktop:col-span-2">
            <Skeleton className="h-4 w-48 max-w-full rounded-md" />
            <Skeleton className="h-3 w-20 rounded-md" />
          </div>
          <Skeleton className="h-7 w-48 max-w-full rounded-md max-desktop:col-span-2" />
          <Skeleton className="h-4 w-16 rounded-md max-desktop:col-span-2" />
          <Skeleton className="h-4 w-20 rounded-md" />
          <Skeleton className="h-5.5 w-10 rounded-full" />
        </div>
      ))}
    </Card>
  );
}
