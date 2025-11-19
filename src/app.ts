import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import errorHandlerMiddleware from "./utils/GlobalErrorHandler";

import authRoutes from "./routes/auth.routes";
import groupRoutes from "./routes/group.routes";

const app = express();

// Middleware
// app.use(express.json());
app.use(express.json({ strict: false }));

app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:3000",
    ], // Allow frontend URLs
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Allow all necessary HTTP methods
    credentials: true,
  })
);
app.use(cookieParser());

// routes
app.use("/api/auth", authRoutes);
app.use("/api/group", groupRoutes);

app.get("/api", (req, res) => {
  res.json({ success: true, message: "Server is Up and Running" });
});

app.use(errorHandlerMiddleware);

export default app;
