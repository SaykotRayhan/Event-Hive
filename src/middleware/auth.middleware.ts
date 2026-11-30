import { Request, Response, NextFunction } from "express";
import type { TJwtPayload, TRole } from "../types/common";
import AppError from "../utils/appError";
import { jwtHelpers } from "../utils/jwtHelpers";

const auth = (...roles: TRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Missing/invalid token");
    }

    const token = header.startsWith("Bearer ")
      ? header.slice(7).trim()
      : header.trim();
    if (!token) {
      throw new AppError(401, "Missing/invalid token");
    }

    let decoded: TJwtPayload;
    try {
      decoded = jwtHelpers.verifyToken(token);
    } catch {
      throw new AppError(401, "Missing/invalid token");
    }

    if (roles.length > 0 && !roles.includes(decoded.role)) {
      throw new AppError(403, "Caller is not an organizer");
    }
    req.user = decoded;
    next();
  };
};

export default auth;
