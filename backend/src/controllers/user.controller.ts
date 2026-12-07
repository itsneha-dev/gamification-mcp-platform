
import type { Request, Response } from "express";
import {
  createUserSchema,
  updateUserSchema,
  getUsersQuerySchema,
} from "../validators/user.validator.js";

import * as userService from "../services/user.service.js";

const getId = (value: string | string[] | undefined) => {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

export const createUserController = async (
  req: Request,
  res: Response
) => {
  const validation = createUserSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const userId = await userService.createUser(validation.data);
    const user = await userService.getUserById(userId);

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to create user",
    });
  }
};

export const getAllUsersController = async (
  req: Request,
  res: Response
) => {
  const validation = getUsersQuerySchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const result = await userService.getAllUsers(validation.data);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const getUserByIdController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID",
    });
  }

  try {
    const user = await userService.getUserById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
};

export const updateUserController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID",
    });
  }

  const validation = updateUserSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const updated = await userService.updateUser(id, validation.data);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = await userService.getUserById(id);

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

export const deactivateUserController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID",
    });
  }

  try {
    const deactivated = await userService.deactivateUser(id);

    if (!deactivated) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deactivated successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate user",
    });
  }
};
