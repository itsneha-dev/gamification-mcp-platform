
import pool from "../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { RewardWinnerStatus } from "../validators/rewardWinner.validator.js";

export interface RewardWinnerRow extends RowDataPacket {
  id: number;
  reward_id: number;
  scheme_id: number;
  user_id: number;
  won_at: Date;
  status: RewardWinnerStatus;
  delivery_address: string | null;
  voucher_code: string | null;
  reward_name: string;
  reward_type: "PHYSICAL" | "DIGITAL";
  scheme_name: string;
  user_name: string;
  user_email: string;
}

export interface RewardWinnerFilters {
  page: number;
  limit: number;
  search?: string;
  status?: RewardWinnerStatus;
  scheme_id?: number;
  reward_id?: number;
}

const winnerSelectQuery = `
  SELECT
    rw.id,
    rw.reward_id,
    rw.scheme_id,
    rw.user_id,
    rw.won_at,
    rw.status,
    rw.delivery_address,
    rw.voucher_code,
    r.reward_name,
    r.reward_type,
    s.name AS scheme_name,
    u.name AS user_name,
    u.email AS user_email
  FROM reward_winner rw
  INNER JOIN rewards r ON r.id = rw.reward_id
  INNER JOIN schemes s ON s.id = rw.scheme_id
  INNER JOIN users u ON u.id = rw.user_id
`;

export const getAllRewardWinners = async (
  filters: RewardWinnerFilters
) => {
  const { page, limit, search, status, scheme_id, reward_id } = filters;
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (search) {
    conditions.push(
      "(u.name LIKE ? OR u.email LIKE ? OR r.reward_name LIKE ? OR s.name LIKE ?)"
    );

    const searchValue = `%${search}%`;
    values.push(searchValue, searchValue, searchValue, searchValue);
  }

  if (status) {
    conditions.push("rw.status = ?");
    values.push(status);
  }

  if (scheme_id) {
    conditions.push("rw.scheme_id = ?");
    values.push(scheme_id);
  }

  if (reward_id) {
    conditions.push("rw.reward_id = ?");
    values.push(reward_id);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [rows] = await pool.execute<RewardWinnerRow[]>(
    `${winnerSelectQuery}
     ${whereClause}
     ORDER BY rw.won_at DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countRows] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total
     FROM reward_winner rw
     INNER JOIN rewards r ON r.id = rw.reward_id
     INNER JOIN schemes s ON s.id = rw.scheme_id
     INNER JOIN users u ON u.id = rw.user_id
     ${whereClause}`,
    values
  );

  const total = Number(countRows[0].total);

  return {
    winners: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getRewardWinnerById = async (id: number) => {
  const [rows] = await pool.execute<RewardWinnerRow[]>(
    `${winnerSelectQuery}
     WHERE rw.id = ?
     LIMIT 1`,
    [id]
  );

  return rows[0] ?? null;
};

export const updateRewardWinnerStatus = async (
  id: number,
  status: RewardWinnerStatus
) => {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE reward_winners
     SET status = ?
     WHERE id = ?`,
    [status, id]
  );

  return result.affectedRows > 0;
};
