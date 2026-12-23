import express from "express";
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import Customer from "../models/Customer.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// Create a new transaction (credit = udhar given, payment = money received)
router.post("/", verifyToken, async (req, res) => {
    try {
        const { customerId, type, amount, note, date } = req.body;

        if (!customerId || !type || amount === undefined) {
            return res
                .status(400)
                .json({ message: "customerId, type, and amount are required" });
        }

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({ message: "Invalid customerId" });
        }

        if (!["credit", "payment"].includes(type)) {
            return res
                .status(400)
                .json({ message: "Type must be either 'credit' or 'payment'" });
        }

        const numericAmount = Number(amount);
        if (Number.isNaN(numericAmount) || numericAmount <= 0) {
            return res
                .status(400)
                .json({ message: "Amount must be greater than 0" });
        }

        // Ensure the customer belongs to the logged-in shop owner
        const customer = await Customer.findOne({
            _id: customerId,
            owner: req.userId,
        });

        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        const transaction = await Transaction.create({
            owner: req.userId,
            customer: customer._id,
            type,
            amount: numericAmount,
            note: note ? String(note).trim() : "",
            date: date ? new Date(date) : new Date(),
        });

        // Update customer balance automatically:
        // credit  => customer owes more (+)
        // payment => customer balance decreases (-)
        const balanceDelta = type === "credit" ? numericAmount : -numericAmount;

        const updatedCustomer = await Customer.findOneAndUpdate(
            { _id: customer._id, owner: req.userId },
            { $inc: { balance: balanceDelta } },
            { new: true }
        );

        res.status(201).json({
            message: "Transaction recorded successfully",
            transaction,
            customer: updatedCustomer,
        });
    } catch (error) {
        console.error("POST transaction error:", error);
        res.status(500).json({ message: "Failed to record transaction" });
    }
});

// Get all transactions (optionally filtered by ?customerId=...)
router.get("/", verifyToken, async (req, res) => {
    try {
        const filter = { owner: req.userId };

        if (req.query.customerId) {
            if (!mongoose.Types.ObjectId.isValid(req.query.customerId)) {
                return res.status(400).json({ message: "Invalid customerId" });
            }
            filter.customer = req.query.customerId;
        }

        const transactions = await Transaction.find(filter)
            .populate("customer", "name phone balance")
            .sort({ date: -1, createdAt: -1 });

        res.json(transactions);
    } catch (error) {
        console.error("GET transactions error:", error);
        res.status(500).json({ message: "Failed to fetch transactions" });
    }
});

// Get transactions for a specific customer
router.get("/customer/:customerId", verifyToken, async (req, res) => {
    try {
        const { customerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({ message: "Invalid customerId" });
        }

        const customer = await Customer.findOne({
            _id: customerId,
            owner: req.userId,
        });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        const transactions = await Transaction.find({
            owner: req.userId,
            customer: customerId,
        }).sort({ date: -1, createdAt: -1 });

        res.json({ customer, transactions });
    } catch (error) {
        console.error("GET customer ledger error:", error);
        res.status(500).json({ message: "Failed to fetch customer ledger" });
    }
});

// Update a transaction and recalculate customer balance
router.put("/:id", verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { type, amount, note, date } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid transaction id" });
        }

        if (!["credit", "payment"].includes(type)) {
            return res
                .status(400)
                .json({ message: "Type must be either 'credit' or 'payment'" });
        }

        const numericAmount = Number(amount);
        if (Number.isNaN(numericAmount) || numericAmount <= 0) {
            return res
                .status(400)
                .json({ message: "Amount must be greater than 0" });
        }

        const transaction = await Transaction.findOne({
            _id: id,
            owner: req.userId,
        });

        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        // Reverse old effect and apply new effect in one atomic $inc
        const oldDelta =
            transaction.type === "credit"
                ? Number(transaction.amount || 0)
                : -Number(transaction.amount || 0);
        const newDelta = type === "credit" ? numericAmount : -numericAmount;
        const netDelta = newDelta - oldDelta;

        transaction.type = type;
        transaction.amount = numericAmount;
        transaction.note = note !== undefined ? String(note).trim() : transaction.note;
        if (date) {
            transaction.date = new Date(date);
        }

        await transaction.save();

        const updatedCustomer = await Customer.findOneAndUpdate(
            { _id: transaction.customer, owner: req.userId },
            { $inc: { balance: netDelta } },
            { new: true }
        );

        res.json({
            message: "Transaction updated and balance recalculated",
            transaction,
            customer: updatedCustomer,
        });
    } catch (error) {
        console.error("PUT transaction error:", error);
        res.status(500).json({ message: "Failed to update transaction" });
    }
});

// Delete a transaction and reverse its effect on Customer.balance
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid transaction id" });
        }

        const transaction = await Transaction.findOneAndDelete({
            _id: id,
            owner: req.userId,
        });

        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        // Reverse the original balance change
        const reverseDelta =
            transaction.type === "credit" ? -transaction.amount : transaction.amount;

        const updatedCustomer = await Customer.findOneAndUpdate(
            { _id: transaction.customer, owner: req.userId },
            { $inc: { balance: reverseDelta } },
            { new: true }
        );

        res.json({
            message: "Transaction deleted and balance reverted",
            customer: updatedCustomer,
        });
    } catch (error) {
        console.error("DELETE transaction error:", error);
        res.status(500).json({ message: "Failed to delete transaction" });
    }
});

export default router;