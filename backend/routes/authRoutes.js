import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// نوی هټیوال ثبتول
router.post("/register", async (req, res) => {
    try {
        const { shopName, phone, password } = req.body;

        if (!shopName || !phone || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ phone });
        if (existingUser) {
            return res.status(409).json({ message: " phone number is already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            shopName,
            phone,
            password: hashedPassword,
        });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.status(201).json({
            message: "registeration successful",
            token,
            user: { id: user._id, shopName: user.shopName, phone: user.phone },
        });
    } catch (error) {
        res.status(500).json({ message: "registration failed" });
    }
});

// ننوتل
router.post("/login", async (req, res) => {
    try {
        const { phone, password } = req.body;

        const user = await User.findOne({ phone });
        if (!user) {
            return res.status(401).json({ message: "password or phone is invalid" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "password or phone is invalid" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.json({
            message: "login successful",
            token,
            user: { id: user._id, shopName: user.shopName, phone: user.phone },
        });
    } catch (error) {
        res.status(500).json({ message: "login failed" });
    }
});

export default router;