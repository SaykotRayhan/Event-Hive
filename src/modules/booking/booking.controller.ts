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
) => {
  try {
    const bookings = await BookingService.getMyBookings(req.user!.id);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = bookingIdSchema.parse(req.params);
    const booking = await BookingService.cancelBooking(id, req.user!.id);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const BookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
