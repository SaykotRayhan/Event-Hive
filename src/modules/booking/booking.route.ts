import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { BookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth("attendee", "organizer"),
  BookingController.createBooking,
);
router.get("/", auth(), BookingController.getMyBookings);
router.patch("/:id/cancel", auth(), BookingController.cancelBooking);

export const BookingRoutes = router;
