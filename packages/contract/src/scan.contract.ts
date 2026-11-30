import { z } from "zod";
import { VoidSchema } from "./common.contract";
import { LibraryIdSchema } from "./ids";
import { orpc } from "./orpc";

export const ScanCreateSchema = z.object({ libraryId: LibraryIdSchema });
export type ScanCreate = z.infer<typeof ScanCreateSchema>;

export const ScanStatusSchema = z.enum(["succeeded", "failed"]);
export type ScanStatus = z.infer<typeof ScanStatusSchema>;

export const scansContract = orpc
  .route({ prefix: "/scans", tags: ["scans"] })
  .router({
    create: orpc
      .route({
        method: "POST",
        path: "/",
        successStatus: 202,
      })
      .input(ScanCreateSchema)
      .output(VoidSchema),
  });
