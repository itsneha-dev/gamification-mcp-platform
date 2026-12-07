
import pool from "../config/database.js";
import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";
import { randomUUID } from "crypto";

interface SchemeRow extends RowDataPacket {
  id: number;
  name: string;
  status: string;
}

interface RewardRow extends RowDataPacket {
  id: number;
  reward_name: string;
  reward_type: "PHYSICAL" | "DIGITAL";
  available_quantity: number;
}

class TransactionError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "TransactionError";
    this.statusCode = statusCode;
  }
}

export const playScheme = async (
  userId: number,
  schemeId: number
) => {
  const connection = await pool.getConnection();

  try {
    // STEP 1: Start MySQL transaction
    await connection.beginTransaction();

    // STEP 2: Lock scheme row
    // This serializes play requests for the same scheme.
    const [schemeRows] = await connection.execute<SchemeRow[]>(
      `SELECT id, name, status
       FROM schemes
       WHERE id = ?
       AND status = 'ACTIVE'
       AND start_date <= CURDATE()
       AND end_date >= CURDATE()
       FOR UPDATE`,
      [schemeId]
    );

    const scheme = schemeRows[0];

    if (!scheme) {
      throw new TransactionError(
        "Scheme is not active or is outside its valid dates",
        400
      );
    }

    // STEP 3: Check whether user has already won
    const [winnerRows] = await connection.execute<RowDataPacket[]>(
      `SELECT id
       FROM reward_winner
       WHERE user_id = ?
       AND scheme_id = ?
       LIMIT 1`,
      [userId, schemeId]
    );

    if (winnerRows.length > 0) {
      throw new TransactionError(
        "You have already won this scheme",
        409
      );
    }

    // STEP 4: Randomly select one available reward
    const [rewardRows] = await connection.execute<RewardRow[]>(
      `SELECT
         id,
         reward_name,
         reward_type,
         available_quantity
       FROM rewards
       WHERE scheme_id = ?
       AND status = 'ACTIVE'
       AND available_quantity > 0
       ORDER BY RAND()
       LIMIT 1
       FOR UPDATE`,
      [schemeId]
    );

    const reward = rewardRows[0] ?? null;

    // STEP 5: Generate transaction code
    const transactionCode = `TXN-${randomUUID()}`;

    const result = reward ? "WON" : "LOST";

    const message = reward
      ? `Congratulations! You won ${reward.reward_name}`
      : "No rewards are currently available. Please try again later.";

    // STEP 6: Create transaction record
    const [transactionResult] =
      await connection.execute<ResultSetHeader>(
        `INSERT INTO transactions (
          transaction_code,
          user_id,
          scheme_id,
          reward_id,
          transaction_status,
          result,
          message
        )
        VALUES (?, ?, ?, ?, 'SUCCESS', ?, ?)`,
        [
          transactionCode,
          userId,
          schemeId,
          reward?.id ?? null,
          result,
          message,
        ]
      );

    const transactionId = transactionResult.insertId;

    // STEP 7: Create scheme play record
    await connection.execute(
      `INSERT INTO scheme_play (
        transaction_id,
        scheme_id,
        user_id,
        reward_id,
        play_status
      )
      VALUES (?, ?, ?, ?, ?)`,
      [
        transactionId,
        schemeId,
        userId,
        reward?.id ?? null,
        result,
      ]
    );

    if (reward) {
      // STEP 8: Reduce available stock
      const [stockResult] =
        await connection.execute<ResultSetHeader>(
          `UPDATE rewards
           SET available_quantity = available_quantity - 1
           WHERE id = ?
           AND available_quantity > 0`,
          [reward.id]
        );

      if (stockResult.affectedRows !== 1) {
        throw new Error("Reward stock is no longer available");
      }

      // STEP 9: Create winner record
      await connection.execute(
        `INSERT INTO reward_winner (
          transaction_id,
          reward_id,
          scheme_id,
          user_id
        )
        VALUES (?, ?, ?, ?)`,
        [
          transactionId,
          reward.id,
          schemeId,
          userId,
        ]
      );
    }

    // STEP 10: Save all database changes
    await connection.commit();

    return {
      transaction_id: transactionId,
      transaction_code: transactionCode,
      scheme_id: schemeId,
      result,
      reward: reward
        ? {
            id: reward.id,
            reward_name: reward.reward_name,
            reward_type: reward.reward_type,
          }
        : null,
      message,
    };

  } catch (error) {
    // Undo all changes if anything fails
    await connection.rollback();

    throw error;

  } finally {
    // Return connection to the pool
    connection.release();
  }
};
