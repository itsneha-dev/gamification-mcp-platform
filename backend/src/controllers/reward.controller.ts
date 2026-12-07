
import type { Request, Response } from "express";

import {
  createRewardSchema,
  updateRewardSchema,
  updateRewardStatusSchema,
  getRewardsQuerySchema,
} from "../validators/reward.validator.js";

import {
  createReward,
  getAllRewards,
  getRewardById,
  updateReward,
  updateRewardStatus,
  deactivateReward,
} from "../services/reward.service.js";


const getId = (value: string | string[] | undefined) => {
  if (typeof value !== "string") return null;

  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const handleRewardError = (
  res: Response,
  error: unknown
) => {
  const err = error as {
    name?: string;
    message?: string;
    code?: string;
  };

  if (err.name === "InvalidScheme") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err.name === "InvalidRewardQuantity") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      message: "Duplicate record found",
    });
  }

  console.error("Reward API Error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// CREATE REWARD
export const createRewardController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = createRewardSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
    }

    const rewardId = await createReward(validation.data);

    const reward = await getRewardById(rewardId);

    return res.status(201).json({
      success: true,
      message: "Reward created successfully",
      data: reward,
    });
  } catch (error) {
    return handleRewardError(res, error);
  }
};

// GET ALL REWARDS
export const getAllRewardsController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = getRewardsQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.flatten(),
      });
    }

    const result = await getAllRewards(validation.data);

    return res.status(200).json({
      success: true,
      message: "Rewards fetched successfully",
      data: result.rewards,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleRewardError(res, error);
  }
};

// GET REWARD BY ID
export const getRewardByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward ID",
      });
    }

    const reward = await getRewardById(id);

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: "Reward not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reward fetched successfully",
      data: reward,
    });
  } catch (error) {
    return handleRewardError(res, error);
  }
};

// UPDATE REWARD
export const updateRewardController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward ID",
      });
    }

    const validation = updateRewardSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
    }

    const updated = await updateReward(id, validation.data);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Reward not found or no fields to update",
      });
    }

    const reward = await getRewardById(id);

    return res.status(200).json({
      success: true,
      message: "Reward updated successfully",
      data: reward,
    });
  } catch (error) {
    return handleRewardError(res, error);
  }
};

// UPDATE REWARD STATUS
export const updateRewardStatusController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward ID",
      });
    }

    const validation = updateRewardStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward status",
        errors: validation.error.flatten(),
      });
    }

    const updated = await updateRewardStatus(
      id,
      validation.data.status
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Reward not found",
      });
    }

    const reward = await getRewardById(id);

    return res.status(200).json({
      success: true,
      message: "Reward status updated successfully",
      data: reward,
    });
  } catch (error) {
    return handleRewardError(res, error);
  }
};

// DELETE REWARD (SOFT DELETE)
export const deleteRewardController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid reward ID",
      });
    }

    const deleted = await deactivateReward(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Reward not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reward deactivated successfully",
    });
  } catch (error) {
    return handleRewardError(res, error);
  }
};
