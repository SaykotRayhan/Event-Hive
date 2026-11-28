import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { TCreateBooking } from "./booking.validation";

const createBooking = async (userId: number, payload: TCreateBooking) => {
  const { event_id, tickets_booked } = payload;

  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    event_id,
  ]);
  const event = eventResult.rows[0];

  if (!event) throw new AppError(404, "Event not found");
  if (event.organizer_id === userId)
    throw new AppError(403, "Organizers cannot book their own event");
  if (new Date(event.date) < new Date())
    throw new AppError(400, "Cannot book an event that has already passed");
  if (event.available_seats < tickets_booked)
    throw new AppError(400, "Insufficient available seats for this event");

  // Checking if enough seat left
  const updated = await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1
     WHERE id = $2 AND available_seats >= $1`,
    [tickets_booked, event_id],
  );

  if (updated.rowCount === 0) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const totalPrice = Number(event.price) * tickets_booked;
  // Finally create booking
  const result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [event_id, userId, tickets_booked, totalPrice],
  );

  return result.rows[0];
};
const getMyBookings = async (userId: number, payload: TCreateBooking) => {};
const cancelBooking = async (userId: number, payload: TCreateBooking) => {};

export const BookingService = { createBooking, getMyBookings, cancelBooking };
