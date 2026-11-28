import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { EventController } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), EventController.createEvent);

export const EventRoutes = router;
