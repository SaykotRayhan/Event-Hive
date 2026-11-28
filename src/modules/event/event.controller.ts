import type { NextFunction, Request, Response } from "express";
import apiResponse from "../../utils/apiResponse";
// import { EventService } from "./event.service";
import {
  createEventSchema,
  eventIdSchema,
  updateEventSchema,
} from "./event.validation";
import { EventService } from "./event.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createEventSchema.parse(req.body);
    const event = await EventService.createEvent(req.user!.id, payload);

    apiResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const EventController = {
  createEvent,
  //   getAllEvents,
  //   getEventById,
  //   updateEvent,
  //   deleteEvent,
};
