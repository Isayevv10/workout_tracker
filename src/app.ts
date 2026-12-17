import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import {
  workoutRouter,
  authRouter,
  exerciseRouter,
  workoutExerciseRouter,
} from "./routes";
import { verifyToken } from "./middlewares/auth.middleware";
import { errorHandler } from "./middlewares/error.middleware";
import {
  apiLimiter,
  authLimiter,
  userLimiter,
} from "./middlewares/rateLimiter";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";

dotenv.config();

const app: Application = express();

app.set("trust proxy", 1);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(cors());

// 1. Ümumi bütün /api sorğularına limit tətbiqi
// app.use("/api", apiLimiter);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/workouts", verifyToken, userLimiter, workoutRouter);
app.use("/api/exercise", verifyToken, userLimiter, exerciseRouter);
app.use(
  "/api/workoutExercise",
  verifyToken,
  userLimiter,
  workoutExerciseRouter,
);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use(errorHandler);

export default app;
