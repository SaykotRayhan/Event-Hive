import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import env from "../../config/env";
import { TSignup, TLogin } from "./auth.validation";
import AppError from "../../utils/appError";
import { jwtHelpers } from "../../utils/jwtHelpers";

const signup = async (payload: TSignup) => {
  const { name, email, password, role } = payload;

  const isUserExists = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );
  if (isUserExists.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );
  return result.rows[0];
};

const login = async (payload: TLogin) => {
  const { email, password } = payload;

  const isUserExists = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );
  const user = isUserExists.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwtHelpers.generateToken({ id: user.id, role: user.role });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const AuthService = { signup, login };
