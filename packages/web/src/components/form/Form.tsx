import type { ComponentProps } from "react";
import { useFormContext } from "@/lib/form";

export function Form(props: ComponentProps<"form">) {
  const form = useFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
      {...props}
    />
  );
}
