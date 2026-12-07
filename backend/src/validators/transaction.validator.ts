
import { z } from "zod";

export const createTransactionSchema = z.object({
  scheme_id: z
    .number({
      error: "Scheme ID is required",
    })
    .int("Scheme ID must be an integer")
    .positive("Scheme ID must be greater than zero"),
});

export type CreateTransactionInput = z.infer<
  typeof createTransactionSchema
>;
