import { userAuth } from "@/auth/auth.middleware";
import { orThrow } from "@/lib/db";
import { orpc } from "@/lib/orpc";

const userBase = orpc.scans.use(userAuth);

const create = userBase.create.handler(({ context, input }) => {
  orThrow(
    context.db.query.libraries.findFirst({
      columns: { id: true },
      where: { id: input.libraryId },
    }),
  );
  void context.schedulers.scan.scan(input.libraryId);
});

export const scansRouter = orpc.scans.router({ create });
