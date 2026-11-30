import { getRouteApi } from "@tanstack/react-router";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/Select";
import { m } from "@/paraglide/messages.js";
import { jobStatuses, QueueStatusSchema } from "../-lib/job";

const Route = getRouteApi("/(app)/");

const items = [
  { value: null, label: m.statusAll() },
  ...QueueStatusSchema.options.map((value) => ({
    value,
    label: jobStatuses[value].label,
  })),
];

export function JobStatusSelect() {
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <Select
      items={items}
      value={status ?? null}
      onValueChange={(value) =>
        navigate({ search: { page: 0, status: value ?? undefined } })
      }
    >
      <SelectTrigger aria-label={m.jobsStatusLabel()} className="w-48">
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
  );
}
