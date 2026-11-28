import type { NextFunction, Request, Response } from "express";
import apiResponse from "../../utils/apiResponse";
import { BookingService } from "./booking.service";
import { bookingIdSchema, createBookingSchema } from "./booking.validation";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {};
const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {};
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {};

export const BookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
