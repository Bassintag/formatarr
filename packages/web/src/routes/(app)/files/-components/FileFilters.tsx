import { FileStatusSchema } from "@formatarr/contract";
import { useDebouncedCallback } from "@tanstack/react-pacer/debouncer";
import { getRouteApi } from "@tanstack/react-router";
import type { ChangeEvent } from "react";
import { Field, FieldLabel } from "@/components/Field";
import { Input } from "@/components/Input";
import {
  Select,
  SelectItem,
  SelectLabel,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/Select";
import { m } from "@/paraglide/messages.js";
import { statusLabels } from "../-lib/file";
import { FileLibrarySelect } from "./FileLibrarySelect";

const Route = getRouteApi("/(app)/files");

const statusItems = [
  { value: null, label: m.statusAll() },
  ...FileStatusSchema.options.map((value) => ({
    value,
    label: statusLabels[value],
  })),
];

export function FileFilters() {
  const { search, libraryId, status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const handleSearch = useDebouncedCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      navigate({
        search: (prev) => ({
          ...prev,
          search: e.target.value,
          page: undefined,
        }),
        replace: true,
      });
    },
    { wait: 500 },
  );

  return (
    <div className="grid grid-cols-2 items-end gap-4 desktop:flex desktop:flex-row desktop:flex-wrap">
      <Field className="col-span-2 grow basis-65">
        <FieldLabel>{m.filesSearch()}</FieldLabel>
        <Input
          type="search"
          placeholder={m.filesSearchPlaceholder()}
          defaultValue={search}
          onChange={handleSearch}
        />
      </Field>
      <div className="min-w-0 shrink basis-50 desktop:min-w-37.5">
        <FileLibrarySelect
          defaultValue={libraryId}
          onValueChange={(libraryId) => {
            navigate({
              search: (prev) => ({
                ...prev,
                libraryId: libraryId ?? undefined,
                page: undefined,
              }),
              replace: true,
            });
          }}
        />
      </div>
      <Field className="min-w-0 shrink basis-50 desktop:min-w-37.5">
        <Select
          items={statusItems}
          defaultValue={status}
          onValueChange={(status) => {
            navigate({
              search: (prev) => ({
                ...prev,
                status: status ?? undefined,
                page: undefined,
              }),
              replace: true,
            });
          }}
        >
          <SelectLabel>{m.commonStatus()}</SelectLabel>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            {statusItems.map((item) => (
              <SelectItem key={item.label} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </Field>
    </div>
  );
}
