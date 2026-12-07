
import { z } from "zod";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, "Enter a valid calendar date");

export const createSchemeSchema = z
  .object({
    scheme_code: z.string().trim().min(3).max(50),
    name: z.string().trim().min(3).max(150),
    description: z.string().optional().nullable(),
    start_date: dateSchema,
    end_date: dateSchema,
  })
  .refine(
    (data) => data.end_date >= data.start_date,
    {
      message: "End date must be after or equal to start date",
      path: ["end_date"],
    }
  );

export const updateSchemeSchema = z
  .object({
    scheme_code: z.string().trim().min(3).max(50).optional(),
    name: z.string().trim().min(3).max(150).optional(),
    description: z.string().optional().nullable(),
    start_date: dateSchema.optional(),
    end_date: dateSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const updateSchemeStatusSchema = z.object({
  status: z.enum([
    "DRAFT",
    "ACTIVE",
    "PAUSED",
    "COMPLETED",
    "ARCHIVED",
  ]),
});

export const getSchemesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.enum([
    "DRAFT",
    "ACTIVE",
    "PAUSED",
    "COMPLETED",
    "ARCHIVED",
  ]).optional(),
});
