import { Toast } from "@base-ui/react/toast";

export const toasts = Toast.createToastManager();

export function success(description: string) {
  return { type: "success", description };
}

export function failure(description: string) {
  return {
    type: "error",
    description,
    timeout: 0,
    priority: "high" as const,
  };
}
