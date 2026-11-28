import type { NextFunction, Request, Response } from "express";
import apiResponse from "../../utils/apiResponse";
import { BookingService } from "./booking.service";
import { bookingIdSchema, createBookingSchema } from "./booking.validation";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = createBookingSchema.parse(req.body);
    const booking = await BookingService.createBooking(req.user!.id, payload);

    apiResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};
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
