
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";

dotenv.config();

const app = express();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    throw new Error("MONGO_URI is missing in environment variables");
}

// Security
app.use(helmet());

// CORS
app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "https://khata-app-dun.vercel.app"
        ],
        credentials: true
    })
);

// Middleware
app.use(express.json());

// Rate Limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
});

app.use("/api", apiLimiter);

// Test Route
app.get("/", (req, res) => {
    res.json({
        message: "Udhar Khata API is running"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/transactions", transactionRoutes);

// MongoDB Connection
try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");
} catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
}

export default app;
