import { userAuth } from "@/auth/auth.middleware";
import { orpc } from "@/lib/orpc";
import { generateSecret } from "@/settings/config.schema";

const userSettings = orpc.settings.use(userAuth);

const get = userSettings.get.handler(({ context }) => {
  return context.settings.read();
});

const update = userSettings.update.handler(({ context, input }) => {
  return context.settings.update(input);
});

const regenerateApiKey = userSettings.regenerateApiKey.handler(
  ({ context }) => {
    return context.settings.update({ auth: { apiKey: generateSecret() } });
  },
);

export const settingsRouter = orpc.settings.router({
  get,
  update,
  regenerateApiKey,
});
