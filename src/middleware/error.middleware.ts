import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import AppError from "../utils/appError";
import sendResponse from "../utils/apiResponse";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // Zod validation errors
  if (err instanceof ZodError) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "Validation Error",
      errors: err.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  }

  // Custom AppError
  if (err instanceof AppError) {
    return sendResponse(res, {
      statusCode: err.statusCode,
      success: false,
      message: err.message,
    });
  }

  // Any other error
  console.error(err);
  return sendResponse(res, {
    statusCode: 500,
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;
