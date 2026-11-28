import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { TCreateBooking } from "./booking.validation";

const createBooking = async (userId: number, payload: TCreateBooking) => {};
const getMyBookings = async (userId: number, payload: TCreateBooking) => {};
const cancelBooking = async (userId: number, payload: TCreateBooking) => {};

export const BookingService = { createBooking, getMyBookings, cancelBooking };
