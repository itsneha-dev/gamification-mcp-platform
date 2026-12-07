
import pool from "../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export type SchemeStatus =
  | "DRAFT"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "ARCHIVED";

interface SchemeRow extends RowDataPacket {
  id: number;
  scheme_code: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  status: SchemeStatus;
  created_by: number;
  created_at: Date;
  updated_at: Date;
  created_by_name?: string;
}

interface CreateSchemeInput {
  scheme_code: string;
  name: string;
  description?: string | null;
  start_date: string;
  end_date: string;
}

interface UpdateSchemeInput {
  scheme_code?: string;
  name?: string;
  description?: string | null;
  start_date?: string;
  end_date?: string;
}

interface SchemeFilters {
  page: number;
  limit: number;
  search?: string;
  status?: SchemeStatus;
}

const schemeSelectQuery = `
  SELECT
    s.id,
    s.scheme_code,
    s.name,
    s.description,
    s.start_date,
    s.end_date,
    s.status,
    s.created_by,
    s.created_at,
    s.updated_at,
    u.name AS created_by_name
  FROM schemes s
  INNER JOIN users u ON s.created_by = u.id
`;

export const createScheme = async (
  data: CreateSchemeInput,
  createdBy: number
) => {
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO schemes
      (scheme_code, name, description, start_date, end_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.scheme_code,
      data.name,
      data.description ?? null,
      data.start_date,
      data.end_date,
      createdBy,
    ]
  );

  return result.insertId;
};

export const getAllSchemes = async (filters: SchemeFilters) => {
  const { page, limit, search, status } = filters;
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (search) {
    conditions.push(
      "(s.name LIKE ? OR s.scheme_code LIKE ?)"
    );
    values.push(`%${search}%`, `%${search}%`);
  }

  if (status) {
    conditions.push("s.status = ?");
    values.push(status);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const [schemes] = await pool.execute<SchemeRow[]>(
    `${schemeSelectQuery}
     ${whereClause}
     ORDER BY s.created_at DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countResult] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total
     FROM schemes s
     ${whereClause}`,
    values
  );

  const total = Number(countResult[0].total);

  return {
    schemes,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getSchemeById = async (id: number) => {
  const [schemes] = await pool.execute<SchemeRow[]>(
    `${schemeSelectQuery}
     WHERE s.id = ?`,
    [id]
  );

  return schemes[0] ?? null;
};

export const updateScheme = async (
  id: number,
  data: UpdateSchemeInput
) => {
  // Get existing scheme dates
  const existingScheme = await getSchemeById(id);

  if (!existingScheme) {
    return false;
  }

  const startDate = data.start_date ?? existingScheme.start_date;
  const endDate = data.end_date ?? existingScheme.end_date;

  if (endDate < startDate) {
    const error = new Error(
      "End date must be after or equal to start date"
    );
    error.name = "InvalidSchemeDates";
    throw error;
  }

  const allowedFields: Record<string, string> = {
    scheme_code: "scheme_code",
    name: "name",
    description: "description",
    start_date: "start_date",
    end_date: "end_date",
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
    return false;
  }

  values.push(String(id));

  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE schemes
     SET ${fields.join(", ")}
     WHERE id = ? AND status != 'ARCHIVED'`,
    values
  );

  return result.affectedRows > 0;
};

export const updateSchemeStatus = async (
  id: number,
  status: SchemeStatus
) => {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE schemes
     SET status = ?
     WHERE id = ? AND status != 'ARCHIVED'`,
    [status, id]
  );

  return result.affectedRows > 0;
};

export const archiveScheme = async (id: number) => {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE schemes
     SET status = 'ARCHIVED'
     WHERE id = ? AND status != 'ARCHIVED'`,
    [id]
  );

  return result.affectedRows > 0;
};
