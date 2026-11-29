import { z } from "zod";
import { JobStatusSchema } from "./job.contract";
import { orpc } from "./orpc";

export const QueueSchema = z.object({
  jobCounts: z.record(JobStatusSchema, z.int()),
});
export type Queue = z.infer<typeof QueueSchema>;

export const queueContract = orpc
  .route({ prefix: "/queue", tags: ["queue"] })
  .router({
    get: orpc.route({ method: "GET", path: "/" }).output(QueueSchema),
  });
