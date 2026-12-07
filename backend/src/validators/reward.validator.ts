
import { z } from "zod";


const rewardTypeSchema = z.enum([
  "PHYSICAL",
  "DIGITAL",
]);

// Allowed reward statuses
const rewardStatusSchema = z.enum([
  "ACTIVE",
  "INACTIVE",
]);

export const createRewardSchema = z.object({
  reward_name: z
    .string()
    .trim()
    .min(1, "Reward name is required")
    .max(150, "Reward name cannot exceed 150 characters"),

  reward_type: rewardTypeSchema,

  description: z
    .string()
    .trim()
    .max(5000, "Description cannot exceed 5000 characters")
    .nullable()
    .optional(),

  image_url: z
    .string()
    .trim()
    .url("Please provide a valid image URL")
    .nullable()
    .optional(),

  scheme_id: z
    .number()
    .int("Scheme ID must be an integer")
    .positive("Scheme ID must be greater than zero"),

  total_quantity: z
    .number()
    .int("Total quantity must be an integer")
    .min(0, "Total quantity cannot be negative"),

  available_quantity: z
    .number()
    .int("Available quantity must be an integer")
    .min(0, "Available quantity cannot be negative"),

  points_required: z
    .number()
    .int("Points must be an integer")
    .min(0, "Points cannot be negative"),
}).refine(
  (data) => data.available_quantity <= data.total_quantity,
  {
    message: "Available quantity cannot exceed total quantity",
    path: ["available_quantity"],
  }
);

// Update reward validation
export const updateRewardSchema = z.object({
  reward_name: z
    .string()
    .trim()
    .min(1, "Reward name is required")
    .max(150)
    .optional(),

  reward_type: rewardTypeSchema.optional(),

  description: z
    .string()
    .trim()
    .max(5000)
    .nullable()
    .optional(),

  image_url: z
    .string()
    .trim()
    .url("Please provide a valid image URL")
    .nullable()
    .optional(),

  scheme_id: z
    .number()
    .int()
    .positive()
    .optional(),

  total_quantity: z
    .number()
    .int()
    .min(0)
    .optional(),

  available_quantity: z
    .number()
    .int()
    .min(0)
    .optional(),

  points_required: z
    .number()
    .int()
    .min(0)
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required for update",
  }
);

// Update reward status validation
export const updateRewardStatusSchema = z.object({
  status: rewardStatusSchema,
});

// Get rewards query validation
export const getRewardsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().positive().max(100).default(10),

  search: z.string().trim().optional(),

  reward_type: rewardTypeSchema.optional(),

  status: rewardStatusSchema.optional(),

  scheme_id: z.coerce.number().int().positive().optional(),
});
