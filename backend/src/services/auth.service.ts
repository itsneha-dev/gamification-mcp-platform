
import pool from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { RowDataPacket } from "mysql2";

interface AuthUser extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password: string;
  status: "Active" | "Inactive";
  role_name: string;
}

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
};

export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
}) => {
  const [roles] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM roles WHERE name = ?",
    ["CUSTOMER"]
  );

  if (!roles.length) {
    throw new Error("CUSTOMER role not found");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const [result] = await pool.execute(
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

  return result;
};

export const loginUser = async (email: string, password: string) => {
  const [users] = await pool.execute<AuthUser[]>(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.password,
       u.status,
       r.name AS role_name
     FROM users u
     INNER JOIN roles r ON u.role_id = r.id
     WHERE u.email = ?
     LIMIT 1`,
    [email]
  );

  const user = users[0];
  if (!user || user.status !== "Active") {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );
  if (!isPasswordValid) {
    return null;
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role_name,
    },
    getJwtSecret(),
    {
      expiresIn: "1h",
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role_name,
    },
  };
};
