import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import globalErrorHandler from "./middleware/error.middleware";
import { authRoutes } from "./modules/auth/auth.route";
import { EventRoutes } from "./modules/event/event.route";
import { BookingRoutes } from "./modules/booking/booking.route";

const app = express();

// basic configuration
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(express.text());
app.use(cookieParser());

// cors configuration
app.use(
  cors({
    origin: "http://localhost:4000",
    optionsSuccessStatus: 200,
  }),
);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", EventRoutes);
app.use("/api/v1/bookings", BookingRoutes);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

// Middleware: handles errors globally
app.use(globalErrorHandler);

export default app;
