import express from "express";
import cors from "cors";
import { pathToFileURL } from "node:url";
import { CLIENT_URL, PORT } from "./config/constants.js";
import uploadRoutes from "./routes/upload.route.js";
import { errorHandler, notFound } from "./middlewares/error-handler.js";

// Built here and exported so the tests can drive it without opening a port.
export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: CLIENT_URL,
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use("/api/upload", uploadRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  createApp().listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
