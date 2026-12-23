import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
            index: true,
        },
        // credit = قرض ورکړل شو | payment = پیسې راغلې / وصولي
        type: {
            type: String,
            enum: ["credit", "payment"],
            required: true,
        },
        amount: {
            type: Number,
            required: [true, "amount is required"],
            min: [0.01, "amount must be a positive number"],
        },
        note: {
            type: String,
            trim: true,
            default: "",
        },
        date: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);