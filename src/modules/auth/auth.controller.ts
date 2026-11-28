import type { Request, Response, NextFunction } from "express";
import apiResponse from "../../utils/apiResponse";
import { AuthService } from "./auth.service";
import { loginSchema, signupSchema } from "./auth.validation";

const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = signupSchema.parse(req.body);
    const user = await AuthService.signup(payload);

    apiResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = loginSchema.parse(req.body);
    const result = await AuthService.login(payload);
    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "User logged in successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const AuthController = { signup, login };
