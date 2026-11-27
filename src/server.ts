import app from "./app";
import { connectDB } from "./config/db";
import env from "./config/env";

const port = env.port;

const startServer = () => {
  try {
    connectDB();
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
  }
};
startServer();
