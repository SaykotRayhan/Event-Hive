import type { NextFunction, Request, Response } from "express";
import apiResponse from "../../utils/apiResponse";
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

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : undefined;

    const events = await EventService.getAllEvents(search);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

const getEventById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = eventIdSchema.parse(req.params);
    const events = await EventService.getEventById(id);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = eventIdSchema.parse(req.params);
    const payload = updateEventSchema.parse(req.body);

    const event = await EventService.updateEvent(id, req.user!.id, payload);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = eventIdSchema.parse(req.params);
    await EventService.deleteEvent(id, req.user!.id);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const EventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
