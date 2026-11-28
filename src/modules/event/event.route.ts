import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { EventController } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), EventController.createEvent);
router.get("/", EventController.getAllEvents);
router.get("/:id", EventController.getEventById);

export const EventRoutes = router;
