import { readVersion } from "./version.macro" with { type: "macro" };

export const VERSION: string = readVersion();
