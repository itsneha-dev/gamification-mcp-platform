
import { z } from "zod";

const winnerStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "DELIVERED",
  "CANCELLED",
]);

export const getRewardWinnersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().trim().optional(),
  status: winnerStatusSchema.optional(),
  scheme_id: z.coerce.number().int().positive().optional(),
  reward_id: z.coerce.number().int().positive().optional(),
});

export const updateRewardWinnerStatusSchema = z.object({
  status: winnerStatusSchema,
});

export type RewardWinnerStatus = z.infer<typeof winnerStatusSchema>;
