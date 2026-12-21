import worldAdventuresRouter from "#api/world-adventures";
import gemsRouter, { gemWebhook } from "#api/gems";
import academyRouter from "#api/academy";
import worldArenaRouter from "#api/world-arena";
import rpgRouter from "#api/rpg";
import express from "express";
import cors from "cors";
import morgan from "morgan";

import lessonsRouter from "#api/lessons";
import adminRouter from "#api/admin";
import newsRouter from "#api/news";
import arcadeRouter from "#api/arcade";
import profileRouter from "#api/profile";
import dailyRouter from "#api/daily";
import trainingRouter from "#api/training";
import contactRouter from "#api/contact";
import shopRouter from "#api/shop";
import authRouter from "#api/auth";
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
      const isLocalFrontend =
        origin && /^http:\/\/(localhost|127\.0\.0\.1):517[0-9]$/.test(origin);

      const isAllowedOrigin =
        !origin ||
        allowedOrigins.includes(origin) ||
        Boolean(isNetlifyPreview) ||
        Boolean(isLocalFrontend);

      callback(null, isAllowedOrigin);
    },
  }),
);
app.use(morgan("dev"));
app.post("/gems/webhook",express.raw({type:"application/json"}),gemWebhook);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(getUserFromToken);

app.get("/", (req, res) => res.send("Hello, World!"));
app.use("/users", usersRouter);
app.use("/lessons", lessonsRouter);
app.use("/shop", shopRouter);
app.use("/rpg", rpgRouter);
app.use("/gems",gemsRouter);
app.use("/academy", academyRouter);
app.use("/world-arena", worldArenaRouter);
app.use("/world-adventures", worldAdventuresRouter);
app.use("/daily", dailyRouter);
app.use("/training", trainingRouter);
app.use("/contact", contactRouter);
app.use("/news", newsRouter);
app.use("/arcade", arcadeRouter);
app.use("/admin", adminRouter);
app.use("/profile", profileRouter);
app.use("/auth", authRouter);

app.use(handlePostgresErrors);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Sorry! Something went wrong.");
});

export default app;
