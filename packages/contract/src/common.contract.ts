import { z } from "zod";

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(0).default(0),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
});
export type Pagination = z.infer<typeof PaginationSchema>;

export const VoidSchema = z.void();

export function PageSchema<T extends z.ZodType>(schema: T) {
  return z.object({
    items: z.array(schema),
    total: z.int(),
  });
}
export type Page<T> = z.infer<ReturnType<typeof PageSchema<z.ZodType<T>>>>;

export function IdParamsSchema<T extends z.ZodType>(schema: T) {
  return z.object({ id: schema });
}

export function EmptyToNullSchema<T extends z.ZodType<string>>(schema: T) {
  return z.preprocess(
    (value) => (value === "" ? null : value),
    schema.nullable(),
  );
}

export function UpdateSchema<
  Shape extends z.core.$ZodShape,
  IdT extends z.ZodType,
>(schema: z.ZodObject<Shape>, idSchema: IdT) {
  return schema.partial().extend({ id: idSchema });
}
