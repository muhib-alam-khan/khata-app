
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

// CORS Configuration
const allowedOrigins = [
    "http://localhost:5173",
    "https://khata-app-dun.vercel.app"
];

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests without an origin (e.g. server-to-server)
        if (!origin) {
            return callback(null, true);
        }

        // Allow fixed production and localhost URLs
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        // Allow this project's Vercel preview deployments
        const isVercelPreview =
            /^https:\/\/khata-[a-z0-9-]+-muhib-alam-khan1\.vercel\.app$/.test(origin);

        if (isVercelPreview) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

// Security
app.use(helmet());

// CORS must run before API routes
app.use(cors(corsOptions));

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
