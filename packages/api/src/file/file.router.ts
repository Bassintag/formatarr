import { EmptyFilter, eq } from "drizzle-orm";
import { userAuth } from "@/auth/auth.middleware";
import { files } from "@/db/schema";
import { fileOptions } from "@/file/file.options";
import {
  firstOrThrow,
  orThrow,
  paginationOption,
  toPage,
  totalOptions,
  type Where,
} from "@/lib/db";
import { orpc } from "@/lib/orpc";
import { dispatchTasks } from "@/task/task.lib";

const userFiles = orpc.files.use(userAuth);

const list = userFiles.list.handler(({ context, input }) => {
  const where: Where<"files"> = {
    libraryId: input.libraryId ?? EmptyFilter,
    status: input.status ?? EmptyFilter,
  };
  if (input.search) where.path = { like: `%${input.search}%` };
  return toPage(
    context.db.query.files.findMany({
      ...fileOptions,
      where,
      orderBy: { id: "asc" },
      ...paginationOption(input),
    }),
    context.db.query.files.findFirst({ ...totalOptions, where }),
  );
});

const get = userFiles.get.handler(({ context, input }) => {
  return orThrow(
    context.db.query.files.findFirst({
      ...fileOptions,
      where: { id: input.id },
    }),
  );
});

const update = userFiles.update.handler(async ({ context, input }) => {
  const { id, ignored } = input;
  firstOrThrow(
    context.db
      .update(files)
      .set({ ignored })
      .where(eq(files.id, id))
      .returning({ id: files.id }),
  );
  if (!ignored) await dispatchTasks(context);
  return orThrow(
    context.db.query.files.findFirst({ ...fileOptions, where: { id } }),
  );
});

export const filesRouter = orpc.files.router({ list, get, update });
