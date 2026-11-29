import type { LibraryId } from "@formatarr/contract";
import { useSuspenseQuery } from "@tanstack/react-query";
import { type ComponentProps, Suspense } from "react";
import { Field } from "@/components/Field";
import {
  Select,
  SelectItem,
  SelectLabel,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/Select";
import { Skeleton } from "@/components/Skeleton";
import { libraryListOptions } from "../-lib/file";

type FileLibrarySelectProps = ComponentProps<typeof Select<LibraryId, false>>;

export function FileLibrarySelect(props: FileLibrarySelectProps) {
  return (
    <Suspense fallback={<FileLibrarySelectSkeleton />}>
      <FileLibrarySelectContent {...props} />
    </Suspense>
  );
}

function FileLibrarySelectContent(props: FileLibrarySelectProps) {
  const libraries = useSuspenseQuery(libraryListOptions);
  const items = [
    { value: null, label: "All libraries" },
    ...libraries.data.map(({ id, name }) => ({ value: id, label: name })),
  ];

  return (
    <Field>
      <Select items={items} {...props}>
        <SelectLabel>Library</SelectLabel>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectPopup>
          {items.map((item) => (
            <SelectItem key={item.value ?? "all"} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  );
}

function FileLibrarySelectSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-5 w-16 rounded-md" />
      <Skeleton className="h-11 rounded-md" />
    </div>
  );
}
