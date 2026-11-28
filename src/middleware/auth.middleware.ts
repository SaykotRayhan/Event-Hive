import { Request, Response, NextFunction } from "express";
import type { TJwtPayload, TRole } from "../types/common";
import AppError from "../utils/appError";
import { jwtHelpers } from "../utils/jwtHelpers";

const auth = (...roles: TRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Authorization token is missing");
    }

    const token = header.startsWith("Bearer ")
      ? header.slice(7).trim()
      : header.trim();
    if (!token) {
      throw new AppError(401, "Authorization token is missing");
    }

    let decoded: TJwtPayload;
    try {
      decoded = jwtHelpers.verifyToken(token);
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (roles.length > 0 && !roles.includes(decoded.role)) {
      throw new AppError(
        403,
        "You do not have permission to perform this action",
      );
    }
    req.user = decoded;
    next();
  };
};

export default auth;
