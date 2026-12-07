
import type { Request, Response } from "express";

import { playScheme } from "../services/rewardTransaction.service.js";
import { createTransactionSchema } from "../validators/transaction.validator.js";

export const playSchemeController = async (
  req: Request,
  res: Response
) => {
  try {

    const validation = createTransactionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
        errors: validation.error.flatten(),
      });
    }
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { scheme_id } = validation.data;
    const result = await playScheme(userId, scheme_id);

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });

  } catch (error) {
    console.error("Play scheme error:", error);
    if (
      error instanceof Error &&
      "statusCode" in error &&
      typeof error.statusCode === "number"
    ) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while processing your play",
    });
  }
};
