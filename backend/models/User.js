import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        shopName: {
            type: String,
            required: [true, "store name is required"],
            trim: true,
        },
        phone: {
            type: String,
            required: [true, "phone number is required"],
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "password is required"],
            minlength: 6,
        },
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);