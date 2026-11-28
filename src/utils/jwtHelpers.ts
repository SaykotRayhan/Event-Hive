import jwt, { type SignOptions } from "jsonwebtoken";
import env from "../config/env";
import { TJwtPayload } from "../types/common";

const generateToken = (payload: TJwtPayload) => {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>,
  };
  return jwt.sign(payload, env.jwt_secret, options);
};

const verifyToken = (token: string) => {
  return jwt.verify(token, env.jwt_secret) as TJwtPayload;
};

export const jwtHelpers = { generateToken, verifyToken };
