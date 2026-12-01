import { z } from "zod";
import {
  IdParamsSchema,
  PageSchema,
  PaginationSchema,
  VoidSchema,
} from "./common.contract";
import { FileSchema } from "./file.contract";
import { FileIdSchema, JobIdSchema, WorkerIdSchema } from "./ids";
import { LibrarySchema } from "./library.contract";
import { actorMeta, orpc, workerMeta } from "./orpc";
import { RuleSchema } from "./rule.contract";
import { WorkerSchema } from "./worker.contract";

export const JobStatusSchema = z.enum([
  "queued",
  "running",
  "succeeded",
  "failed",
  "cancelled",
]);
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const JobSchema = z.object({
  id: JobIdSchema,
  fileId: FileIdSchema,
  rules: z.array(RuleSchema),
  status: JobStatusSchema,
  workerId: WorkerIdSchema.nullable(),
  progress: z.number(),
  attempts: z.int().nonnegative(),
  error: z.string().nullable(),
  createdAt: z.date(),
  startedAt: z.date().nullable(),
  finishedAt: z.date().nullable(),
});
export type Job = z.infer<typeof JobSchema>;

export const JobDetailsSchema = JobSchema.extend({
  file: FileSchema.pick({ path: true, size: true, mediaInfo: true }).extend({
    library: LibrarySchema.pick({ name: true }),
  }),
  worker: WorkerSchema.pick({ name: true }).nullable(),
});
export type JobDetails = z.infer<typeof JobDetailsSchema>;

export const JobLogSchema = z.object({
  message: z.string(),
  createdAt: z.date(),
});
export type JobLog = z.infer<typeof JobLogSchema>;

export const JobLogCreateSchema = z.object({
  id: JobIdSchema,
  message: z.string().min(1),
});
export type JobLogCreate = z.infer<typeof JobLogCreateSchema>;

export const ListJobsInputSchema = PaginationSchema.extend({
  status: z.array(JobStatusSchema).optional(),
  workerId: WorkerIdSchema.optional(),
  fileId: FileIdSchema.optional(),
});
export type ListJobsInput = z.infer<typeof ListJobsInputSchema>;

export const JobCreateSchema = z.object({ fileId: FileIdSchema });
export type JobCreate = z.infer<typeof JobCreateSchema>;

export const JobUpdateSchema = z.object({
  id: JobIdSchema,
  progress: z.number().min(0).max(100).optional(),
  status: JobStatusSchema.extract(["failed", "cancelled"]).optional(),
  error: z.string().optional(),
});
export type JobUpdate = z.infer<typeof JobUpdateSchema>;

export const JobResultSchema = z.object({
  params: IdParamsSchema(JobIdSchema),
  query: z.object({ size: z.coerce.number().int().nonnegative() }),
  body: z.instanceof(ReadableStream<Uint8Array>),
});
export type JobResult = z.infer<typeof JobResultSchema>;

export const jobsContract = orpc
  .route({ prefix: "/jobs", tags: ["jobs"] })
  .router({
    list: orpc
      .route({ method: "GET", path: "/" })
      .input(ListJobsInputSchema)
      .output(PageSchema(JobDetailsSchema)),
    create: orpc
      .route({ method: "POST", path: "/" })
      .input(JobCreateSchema)
      .output(JobSchema),
    get: orpc
      .route({ method: "GET", path: "/{id}" })
      .input(IdParamsSchema(JobIdSchema))
      .output(JobDetailsSchema),
    update: orpc
      .meta(actorMeta)
      .route({ method: "PATCH", path: "/{id}" })
      .input(JobUpdateSchema)
      .output(JobSchema),
    remove: orpc
      .route({ method: "DELETE", path: "/{id}" })
      .input(IdParamsSchema(JobIdSchema))
      .output(VoidSchema),
    listLogs: orpc
      .route({ method: "GET", path: "/{id}/logs" })
      .input(IdParamsSchema(JobIdSchema))
      .output(z.array(JobLogSchema)),
    createLog: orpc
      .meta(workerMeta)
      .route({ method: "POST", path: "/{id}/logs", successStatus: 201 })
      .input(JobLogCreateSchema)
      .output(VoidSchema),
    getSource: orpc
      .meta(workerMeta)
      .route({
        method: "GET",
        path: "/{id}/source",
        responseBodyHint: "octet-stream",
      })
      .input(IdParamsSchema(JobIdSchema))
      .output(z.instanceof(ReadableStream<Uint8Array>)),
    setResult: orpc
      .meta(workerMeta)
      .route({
        method: "PUT",
        path: "/{id}/result",
        inputStructure: "detailed",
        requestBodyHint: "octet-stream",
      })
      .input(JobResultSchema)
      .output(JobSchema),
  });
