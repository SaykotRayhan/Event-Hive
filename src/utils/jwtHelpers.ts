import jwt, { type SignOptions } from "jsonwebtoken";
import env from "../config/env";

type TJwtPayload = {
  id: number;
  role: string;
};
const generateToken = (payload: TJwtPayload) => {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>,
  };
  return jwt.sign(payload, env.jwt_secret, options);
};

const verifyToken = (token: string) => {
  return jwt.verify(token, env.jwt_secret as string);
};

export const jwtHelpers = { generateToken, verifyToken };
