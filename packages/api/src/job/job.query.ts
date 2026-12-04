import type { Job, JobDetails, JobId } from "@formatarr/contract";
import type { Context } from "@/context";
import { jobDetailsOptions, jobOptions } from "@/job/job.options";
import { orThrow, type Tx } from "@/lib/db";

export function getJob(db: Context["db"] | Tx, id: JobId) {
  return orThrow(
    db.query.jobs.findFirst({ ...jobOptions, where: { id } }),
  ) as Job;
}

export function getJobDetails(db: Context["db"], id: JobId) {
  return orThrow(
    db.query.jobs.findFirst({ ...jobDetailsOptions, where: { id } }),
  ) as JobDetails;
}
