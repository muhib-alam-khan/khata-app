import express from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Transaction from "../models/Transaction.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// Add a new customer
router.post("/", verifyToken, async (req, res) => {
    try {
        const { name, phone } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Customer name is required" });
        }

        const customer = await Customer.create({
            owner: req.userId,
            name: name.trim(),
            phone: phone ? phone.trim() : "",
        });

        res.status(201).json(customer);
    } catch (error) {
        res.status(500).json({ message: "Failed to create customer" });
    }
});

// Get all customers for the logged-in shop owner
router.get("/", verifyToken, async (req, res) => {
    try {
        const customers = await Customer.find({ owner: req.userId }).sort({
            createdAt: -1,
        });
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch customers" });
    }
});

// Get single customer details
router.get("/:id", verifyToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid customer id" });
        }

        const customer = await Customer.findOne({
            _id: req.params.id,
            owner: req.userId,
        });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }
        res.json(customer);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch customer" });
    }
});

// Update customer (Edit)
router.put("/:id", verifyToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid customer id" });
        }

        const { name, phone } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Customer name is required" });
        }

        const customer = await Customer.findOneAndUpdate(
            { _id: req.params.id, owner: req.userId },
            {
                name: name.trim(),
                phone: phone ? phone.trim() : "",
            },
            { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        res.json({ customer });
    } catch (error) {
        console.error("PUT customer error:", error);
        res.status(500).json({ message: "Failed to update customer" });
    }
});

// Delete customer (only if balance is 0)
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid customer id" });
        }

        const customer = await Customer.findOne({
            _id: req.params.id,
            owner: req.userId,
        });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        if (Number(customer.balance || 0) !== 0) {
            return res.status(400).json({
                message: "Only customers with 0 balance can be deleted",
            });
        }

        await Transaction.deleteMany({ customer: customer._id });
        await customer.deleteOne();

        res.json({ message: "Customer deleted successfully", id: customer._id });
    } catch (error) {
        console.error("DELETE customer error:", error);
        res.status(500).json({ message: "Failed to delete customer" });
    }
});

export default router;