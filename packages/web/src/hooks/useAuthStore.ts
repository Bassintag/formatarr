import type { Tokens } from "@formatarr/contract";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthState {
  tokens?: Tokens;
  setTokens(tokens: Tokens): void;
  clear(): void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      tokens: undefined,
      setTokens(tokens) {
        set({ tokens });
      },
      clear() {
        set({ tokens: undefined });
      },
    }),
    { name: "formatarr:auth" },
  ),
);
