import { z } from "zod";
import { LoginInputSchema, TokensSchema } from "./auth.contract";
import { orpc, publicMeta } from "./orpc";

export const SetupSchema = z.object({ complete: z.boolean() });
export type Setup = z.infer<typeof SetupSchema>;

export const SetupInputSchema = LoginInputSchema;
export type SetupInput = z.infer<typeof SetupInputSchema>;

export const SetupResultSchema = TokensSchema.extend(SetupSchema.shape);
export type SetupResult = z.infer<typeof SetupResultSchema>;

export const setupContract = orpc
  .route({ prefix: "/setup", tags: ["setup"] })
  .router({
    get: orpc
      .meta(publicMeta)
      .route({ method: "GET", path: "/" })
      .output(SetupSchema),
    create: orpc
      .meta(publicMeta)
      .route({ method: "POST", path: "/" })
      .input(SetupInputSchema)
      .output(SetupResultSchema),
  });
