import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        // هر مشتری باید له یوه مشخص هټیوال (User) سره تړلی وي
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
        },
        phone: {
            type: String,
            trim: true,
            default: "",
        },
        // مثبت عدد = په مشتری پاتې قرض؛ منفي عدد = د مشتری زياته ورکړه/اډوانس؛ 0 = حساب پاک
        balance: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Customer", customerSchema);