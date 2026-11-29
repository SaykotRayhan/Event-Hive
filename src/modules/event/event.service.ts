import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { TCreateEvent, TUpdateEvent } from "./event.validation";

const createEvent = async (organizerId: number, payload: TCreateEvent) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }
  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getEventById = async (id: number) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    id,
  ]);
  const event = eventResult.rows[0];

  if (!event) throw new AppError(404, "Event not found");

  const userResult = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [event.organizer_id],
  );

  return { ...event, organizer: userResult.rows[0] };
};

// Utility function
const findOwnedEvent = async (id: number, userId: number) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  const event = result.rows[0];

  if (!event) throw new AppError(404, "Event not found");
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You are not allowed to modify this event");
  }

  return event;
};
// Utility function
const countSoldTickets = async (eventId: number) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return Number(result.rows[0].sold);
};

const updateEvent = async (
  id: number,
  userId: number,
  payload: TUpdateEvent,
) => {
  await findOwnedEvent(id, userId);

  // Seat adjustment
  let availableSeats: number | null = null;
  if (payload.total_seats !== undefined) {
    const soldTickets = await countSoldTickets(id);
    availableSeats = payload.total_seats - soldTickets;

    if (availableSeats < 0) {
      throw new AppError(
        400,
        `Total seats cannot be lower than tickets already sold (${soldTickets})`,
      );
    }
  }

  const result = await pool.query(
    `Update events SET
       title           = COALESCE($1, title),
       description     = COALESCE($2, description),
       category        = COALESCE($3, category),
       date            = COALESCE($4, date),
       location        = COALESCE($5, location),
       total_seats     = COALESCE($6, total_seats),
       price           = COALESCE($7, price),
       available_seats = COALESCE($8, available_seats)
    WHERE id = $9
    RETURNING *`,
    [
      payload.title ?? null,
      payload.description ?? null,
      payload.category ?? null,
      payload.date ?? null,
      payload.location ?? null,
      payload.total_seats ?? null,
      payload.price ?? null,
      availableSeats,
      id,
    ],
  );
  return result.rows[0];
};
const deleteEvent = async (id: number, userId: number) => {
  await findOwnedEvent(id, userId);

  const soldTickets = await countSoldTickets(id);
  if (soldTickets > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings",
    );
  }

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const EventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
