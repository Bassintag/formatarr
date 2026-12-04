import type { JobDetails, Rule } from "@formatarr/contract";
import { Format, FormatTarget, FormatValue } from "@/components/Format";
import { getRuleTarget } from "@/lib/rule";
import { getRuleSource } from "../-lib/job";

export function JobFormats({ job }: { job: JobDetails }) {
  return (
    <div className="flex flex-row flex-wrap gap-2">
      {job.rules.map((rule) => (
        <JobFormat key={rule.id} job={job} rule={rule} />
      ))}
    </div>
  );
}

export function JobFormat({ job, rule }: { job: JobDetails; rule: Rule }) {
  const { mediaInfo } = job.file;
  const target = getRuleTarget(rule);
  const source =
    mediaInfo && job.status !== "succeeded"
      ? getRuleSource(rule, mediaInfo)
      : undefined;

  return (
    <Format>
      {source && source !== target && <FormatValue>{source}</FormatValue>}
      <FormatTarget>{target}</FormatTarget>
    </Format>
  );
}
