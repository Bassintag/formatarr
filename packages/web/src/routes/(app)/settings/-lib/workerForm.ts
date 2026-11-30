import { type WorkerCreate, WorkerCreateSchema } from "@formatarr/contract";
import { formOptions } from "@tanstack/react-form";

const defaultValues: WorkerCreate = {
  name: "",
};

export const workerFormOptions = formOptions({
  defaultValues,
  validators: {
    onSubmit: WorkerCreateSchema,
  },
});
