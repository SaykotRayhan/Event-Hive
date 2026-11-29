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
const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title, e.date, e.location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId],
  );
  // Formatting the data
  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.title,
      date: row.date,
      location: row.location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};
const cancelBooking = async (bookingId: number, userId: number) => {
  const result = await pool.query(
    `SELECT b.*, e.date AS event_date
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.id = $1`,
    [bookingId],
  );
  const booking = result.rows[0];

  if (!booking) throw new AppError(404, "Booking not found");
  if (booking.attendee_id !== userId)
    throw new AppError(403, "You are not allowed to cancel this booking");
  if (booking.status === "cancelled")
    throw new AppError(409, "Booking is already cancelled");
  if (new Date(booking.event_date) < new Date())
    throw new AppError(
      400,
      "Cannot cancel a booking after the event has started",
    );

  // Cancel the booking (only if still confirmed)
  const updated = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled'
     WHERE id = $1 AND status = 'confirmed'
     RETURNING *`,
    [bookingId],
  );
  if (!updated.rows[0]) {
    throw new AppError(409, "Booking is already cancelled");
  }

  // Return the seats to the event
  await pool.query(
    "UPDATE events SET available_seats = available_seats + $1 WHERE id = $2",
    [booking.tickets_booked, booking.event_id],
  );

  return updated.rows[0];
};

export const BookingService = { createBooking, getMyBookings, cancelBooking };
