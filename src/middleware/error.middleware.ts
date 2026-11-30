import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import AppError from "../utils/appError";
import apiResponse from "../utils/apiResponse";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // Zod validation errors
  if (err instanceof ZodError) {
    return apiResponse(res, {
      statusCode: 400,
      success: false,
      message: "Validation failure",
      errors: err.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  }

  // Custom AppError
  if (err instanceof AppError) {
    return apiResponse(res, {
      statusCode: err.statusCode,
      success: false,
      message: err.message,
    });
  }

  if (err instanceof SyntaxError && "body" in err) {
    return apiResponse(res, {
      statusCode: 400,
      success: false,
      message: "Invalid JSON in request body",
    });
  }

  // Any other error
  console.error(err);
  return apiResponse(res, {
    statusCode: 500,
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;
