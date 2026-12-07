
import type { Request, Response } from "express";

import {
  createSchemeSchema,
  updateSchemeSchema,
  updateSchemeStatusSchema,
  getSchemesQuerySchema,
} from "../validators/scheme.validator.js";

import * as schemeService from "../services/scheme.service.js";

const getId = (value: string | string[] | undefined) => {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const handleDatabaseError = (
  error: unknown,
  res: Response,
  fallbackMessage: string
) => {
  const dbError = error as { code?: string; name?: string };

  if (dbError.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      message: "Scheme code already exists",
    });
  }

  if (dbError.name === "InvalidSchemeDates") {
    return res.status(400).json({
      success: false,
      message: "End date must be after or equal to start date",
    });
  }

  console.error(error);

  return res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
};

// CREATE SCHEME
export const createSchemeController = async (
  req: Request,
  res: Response
) => {
  const validation = createSchemeSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const createdBy = req.user!.id;

    const schemeId = await schemeService.createScheme(
      validation.data,
      createdBy
    );

    const scheme = await schemeService.getSchemeById(schemeId);

    return res.status(201).json({
      success: true,
      message: "Scheme created successfully",
      data: scheme,
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to create scheme"
    );
  }
};

// GET ALL SCHEMES
export const getAllSchemesController = async (
  req: Request,
  res: Response
) => {
  const validation = getSchemesQuerySchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const result = await schemeService.getAllSchemes(
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Schemes fetched successfully",
      data: result.schemes,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to fetch schemes"
    );
  }
};

// GET SCHEME BY ID
export const getSchemeByIdController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid scheme ID",
    });
  }

  try {
    const scheme = await schemeService.getSchemeById(id);

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: scheme,
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to fetch scheme"
    );
  }
};

// UPDATE SCHEME
export const updateSchemeController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid scheme ID",
    });
  }

  const validation = updateSchemeSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const updated = await schemeService.updateScheme(
      id,
      validation.data
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found or already archived",
      });
    }

    const scheme = await schemeService.getSchemeById(id);

    return res.status(200).json({
      success: true,
      message: "Scheme updated successfully",
      data: scheme,
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to update scheme"
    );
  }
};

// UPDATE SCHEME STATUS
export const updateSchemeStatusController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid scheme ID",
    });
  }

  const validation = updateSchemeStatusSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid scheme status",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const updated = await schemeService.updateSchemeStatus(
      id,
      validation.data.status
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found or already archived",
      });
    }

    const scheme = await schemeService.getSchemeById(id);

    return res.status(200).json({
      success: true,
      message: "Scheme status updated successfully",
      data: scheme,
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to update scheme status"
    );
  }
};

// ARCHIVE SCHEME
export const deleteSchemeController = async (
  req: Request,
  res: Response
) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid scheme ID",
    });
  }

  try {
    const archived = await schemeService.archiveScheme(id);

    if (!archived) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found or already archived",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Scheme archived successfully",
    });
  } catch (error) {
    return handleDatabaseError(
      error,
      res,
      "Failed to archive scheme"
    );
  }
};
