import { userAuth } from "@/auth/auth.middleware";
import { orpc } from "@/lib/orpc";
import { generateSecret } from "@/settings/config.schema";

const userBase = orpc.settings.use(userAuth);

const get = userBase.get.handler(({ context }) => {
  return context.settings.read();
});

const update = userBase.update.handler(({ context, input }) => {
  return context.settings.update(input);
});

const regenerateApiKey = userBase.regenerateApiKey.handler(({ context }) => {
  return context.settings.update({ auth: { apiKey: generateSecret() } });
});

export const settingsRouter = orpc.settings.router({
  get,
  update,
  regenerateApiKey,
});
