import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { EventController } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), EventController.createEvent);
router.get("/", EventController.getAllEvents);
router.get("/:id", EventController.getEventById);
router.patch("/:id", auth(), EventController.updateEvent);
router.delete("/:id", auth(), EventController.deleteEvent);

export const EventRoutes = router;
