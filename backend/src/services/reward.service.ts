
import pool from "../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export type RewardType = "PHYSICAL" | "DIGITAL";
export type RewardStatus = "ACTIVE" | "INACTIVE";

export interface RewardRow extends RowDataPacket {
  id: number;
  reward_name: string;
  reward_type: RewardType;
  description: string | null;
  image_url: string | null;
  scheme_id: number;
  scheme_name?: string;
  total_quantity: number;
  available_quantity: number;
  points_required: number;
  status: RewardStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateRewardInput {
  reward_name: string;
  reward_type: RewardType;
  description?: string | null;
  image_url?: string | null;
  scheme_id: number;
  total_quantity: number;
  available_quantity: number;
  points_required: number;
}

export interface UpdateRewardInput {
  reward_name?: string;
  reward_type?: RewardType;
  description?: string | null;
  image_url?: string | null;
  scheme_id?: number;
  total_quantity?: number;
  available_quantity?: number;
  points_required?: number;
}

export interface RewardFilters {
  page: number;
  limit: number;
  search?: string;
  reward_type?: RewardType;
  status?: RewardStatus;
  scheme_id?: number;
}

const rewardSelectQuery = `
  SELECT
    r.id,
    r.reward_name,
    r.reward_type,
    r.description,
    r.image_url,
    r.scheme_id,
    s.name AS scheme_name,
    r.total_quantity,
    r.available_quantity,
    r.points_required,
    r.status,
    r.created_at,
    r.updated_at
  FROM rewards r
  INNER JOIN schemes s ON s.id = r.scheme_id
`;

// Check whether the scheme exists and is not archived
const validateScheme = async (schemeId: number) => {
  const [schemes] = await pool.execute<RowDataPacket[]>(
    `SELECT id
     FROM schemes
     WHERE id = ? AND status != 'ARCHIVED'`,
    [schemeId]
  );

  if (!schemes.length) {
    const error = new Error(
      "Scheme does not exist or has been archived"
    );
    error.name = "InvalidScheme";
    throw error;
  }
};

// CREATE REWARD
export const createReward = async (data: CreateRewardInput) => {
  await validateScheme(data.scheme_id);

  if (data.available_quantity > data.total_quantity) {
    const error = new Error(
      "Available quantity cannot exceed total quantity"
    );
    error.name = "InvalidRewardQuantity";
    throw error;
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO rewards (
      reward_name,
      reward_type,
      description,
      image_url,
      scheme_id,
      total_quantity,
      available_quantity,
      points_required
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.reward_name,
      data.reward_type,
      data.description ?? null,
      data.image_url ?? null,
      data.scheme_id,
      data.total_quantity,
      data.available_quantity,
      data.points_required,
    ]
  );

  return result.insertId;
};

// GET ALL REWARDS WITH FILTERS AND PAGINATION
export const getAllRewards = async (filters: RewardFilters) => {
  const {
    page,
    limit,
    search,
    reward_type,
    status,
    scheme_id,
  } = filters;

  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (search) {
    conditions.push("r.reward_name LIKE ?");
    values.push(`%${search}%`);
  }

  if (reward_type) {
    conditions.push("r.reward_type = ?");
    values.push(reward_type);
  }

  if (status) {
    conditions.push("r.status = ?");
    values.push(status);
  }

  if (scheme_id) {
    conditions.push("r.scheme_id = ?");
    values.push(scheme_id);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [rewards] = await pool.execute<RewardRow[]>(
    `${rewardSelectQuery}
     ${whereClause}
     ORDER BY r.created_at DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countResult] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total
     FROM rewards r
     INNER JOIN schemes s ON s.id = r.scheme_id
     ${whereClause}`,
    values
  );

  const total = Number(countResult[0].total);

  return {
    rewards,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET REWARD BY ID
export const getRewardById = async (id: number) => {
  const [rewards] = await pool.execute<RewardRow[]>(
    `${rewardSelectQuery}
     WHERE r.id = ?`,
    [id]
  );

  return rewards[0] ?? null;
};

// UPDATE REWARD
export const updateReward = async (
  id: number,
  data: UpdateRewardInput
) => {
  const existingReward = await getRewardById(id);

  if (!existingReward) {
    return false;
  }

  const totalQuantity =
    data.total_quantity ?? existingReward.total_quantity;

  const availableQuantity =
    data.available_quantity ?? existingReward.available_quantity;

  if (availableQuantity > totalQuantity) {
    const error = new Error(
      "Available quantity cannot exceed total quantity"
    );
    error.name = "InvalidRewardQuantity";
    throw error;
  }

  if (data.scheme_id !== undefined) {
    await validateScheme(data.scheme_id);
  }

  const allowedFields: Record<string, string> = {
    reward_name: "reward_name",
    reward_type: "reward_type",
    description: "description",
    image_url: "image_url",
    scheme_id: "scheme_id",
    total_quantity: "total_quantity",
    available_quantity: "available_quantity",
    points_required: "points_required",
  };

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(data)) {
    const column = allowedFields[key];

    if (column) {
      fields.push(`${column} = ?`);
      values.push(value as string | number | null);
    }
  }

  if (!fields.length) {
    return false;
  }

  values.push(id);

  await pool.execute<ResultSetHeader>(
    `UPDATE rewards
     SET ${fields.join(", ")}
     WHERE id = ?`,
    values
  );

  return true;
};

// UPDATE REWARD STATUS
export const updateRewardStatus = async (
  id: number,
  status: RewardStatus
) => {
  const existingReward = await getRewardById(id);

  if (!existingReward) {
    return false;
  }

  await pool.execute<ResultSetHeader>(
    `UPDATE rewards
     SET status = ?
     WHERE id = ?`,
    [status, id]
  );

  return true;
};

// SOFT DELETE / DEACTIVATE REWARD
export const deactivateReward = async (id: number) => {
  return updateRewardStatus(id, "INACTIVE");
};
