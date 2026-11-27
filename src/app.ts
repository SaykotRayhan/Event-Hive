import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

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

app.get("/", (req, res) => {
  res.send("Hello, World Again!");
});

export default app;
