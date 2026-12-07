
import pool from "../config/database.js";
import bcrypt from "bcryptjs";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE";
  role_name: string;
  created_at: Date;
}

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
}

interface UpdateUserInput {
  name?: string;
  email?: string;
  phone?: string | null;
  status?: "ACTIVE" | "INACTIVE";
}

interface ListUsersFilters {
  page: number;
  limit: number;
  search?: string;
  status?: "ACTIVE" | "INACTIVE";
}

const userSelectQuery = `
  SELECT
    u.id,
    u.name,
    u.email,
    u.phone,
    u.status,
    u.created_at,
    r.name AS role_name
  FROM users u
  INNER JOIN roles r ON u.role_id = r.id
`;

export const createUser = async (data: CreateUserInput) => {
  const [roles] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM roles WHERE name = ?",
    ["CUSTOMER"]
  );

  if (!roles.length) {
    throw new Error("CUSTOMER role not found");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO users (name, email, password, phone, role_id)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.name,
      data.email,
      hashedPassword,
      data.phone ?? null,
      roles[0].id,
    ]
  );

  return result.insertId;
};

export const getAllUsers = async (filters: ListUsersFilters) => {
  const { page, limit, search, status } = filters;
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (search) {
    conditions.push("(u.name LIKE ? OR u.email LIKE ?)");
    values.push(`%${search}%`, `%${search}%`);
  }

  if (status) {
    conditions.push("u.status = ?");
    values.push(status);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [users] = await pool.execute<UserRow[]>(
    `${userSelectQuery}
     ${whereClause}
     ORDER BY u.created_at DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countResult] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM users u ${whereClause}`,
    values
  );

  return {
    users,
    pagination: {
      page,
      limit,
      total: Number(countResult[0].total),
      totalPages: Math.ceil(Number(countResult[0].total) / limit),
    },
  };
};

export const getUserById = async (id: number) => {
  const [users] = await pool.execute<UserRow[]>(
    `${userSelectQuery} WHERE u.id = ?`,
    [id]
  );

  return users[0] ?? null;
};

export const updateUser = async (id: number, data: UpdateUserInput) => {
  const allowedFields: Record<string, string> = {
    name: "name",
    email: "email",
    phone: "phone",
    status: "status",
  };

  const fields: string[] = [];
  const values: (string | null)[] = [];

  for (const [key, value] of Object.entries(data)) {
    const column = allowedFields[key];

    if (column) {
      fields.push(`${column} = ?`);
      values.push(value as string | null);
    }
  }

  if (!fields.length) {
    throw new Error("No valid fields provided");
  }

  values.push(String(id));

  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE users SET ${fields.join(", ")} WHERE id = ?`,
    values
  );

  return result.affectedRows > 0;
};

export const deactivateUser = async (id: number) => {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE users SET status = 'INACTIVE' WHERE id = ?`,
    [id]
  );

  return result.affectedRows > 0;
};
