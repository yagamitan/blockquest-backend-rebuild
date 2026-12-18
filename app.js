import express from "express";
import cors from "cors";
import morgan from "morgan";

import lessonsRouter from "#api/lessons";
import usersRouter from "#api/users";
import getUserFromToken from "#middleware/getUserFromToken";
import handlePostgresErrors from "#middleware/handlePostgresErrors";

const app = express();

const allowedOrigins = [
  ...(process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : []),
  "http://localhost:5173",
  "http://localhost:5174",
  "https://blockquest-frontend-rebuild.netlify.app",
  "https://blockquest-nexus.netlify.app",
];

app.use(
  cors({
    origin(origin, callback) {
      const isNetlifyPreview =
        origin &&
        /^https:\/\/[a-z0-9-]+--blockquest-frontend-rebuild\.netlify\.app$/.test(
          origin,
        );

      const isAllowedOrigin =
        !origin ||
        allowedOrigins.includes(origin) ||
        Boolean(isNetlifyPreview);

      callback(null, isAllowedOrigin);
    },
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(getUserFromToken);

app.get("/", (req, res) => res.send("Hello, World!"));
app.use("/users", usersRouter);
app.use("/lessons", lessonsRouter);

app.use(handlePostgresErrors);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Sorry! Something went wrong.");
});

export default app;
