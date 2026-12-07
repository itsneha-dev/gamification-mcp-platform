
import type { Request, Response } from "express";

import {
  getRewardWinnersQuerySchema,
  updateRewardWinnerStatusSchema,
} from "../validators/rewardWinner.validator.js";

import {
  getAllRewardWinners,
  getRewardWinnerById,
  updateRewardWinnerStatus,
} from "../services/rewardWinner.service.js";

const getId = (value: string | string[] | undefined) => {
  if (typeof value !== "string") return null;

  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

export const getAllRewardWinnersController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = getRewardWinnersQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.flatten(),
      });
    }

    const result = await getAllRewardWinners(validation.data);

    return res.status(200).json({
      success: true,
      message: "Reward winners fetched successfully",
      data: result.winners,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get reward winners error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reward winners",
    });
  }
};

export const getRewardWinnerByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward winner ID",
      });
    }

    const winner = await getRewardWinnerById(id);

    if (!winner) {
      return res.status(404).json({
        success: false,
        message: "Reward winner not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reward winner fetched successfully",
      data: winner,
    });
  } catch (error) {
    console.error("Get reward winner error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reward winner",
    });
  }
};

export const updateRewardWinnerStatusController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward winner ID",
      });
    }

    const validation = updateRewardWinnerStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid winner status",
        errors: validation.error.flatten(),
      });
    }

    const updated = await updateRewardWinnerStatus(
      id,
      validation.data.status
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Reward winner not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reward winner status updated successfully",
    });
  } catch (error) {
    console.error("Update reward winner status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update reward winner status",
    });
  }
};
