
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
            index: true,
        },

        items: {
            type: Array,
            required: true,
        },

        amount: {
            type: Number,
            required: true,
        },

        address: {
            type: Object,
            required: true,
        },

        status: {
            type: String,
            required: true,
            enum: [
                "Payment Pending",
                "Order Placed",
                "Packing",
                "Shipped",
                "Out for delivery",
                "Delivered",
            ],
            default: "Order Placed",
        },

        paymentMethod: {
            type: String,
            required: true,
        },

        payment: {
            type: Boolean,
            required: true,
            default: false,
        },

        razorpayOrderId: {
            type: String,
            default: null,
        },

        razorpayPaymentId: {
            type: String,
            default: null,
        },

        date: {
            type: Number,
            required: true,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

const orderModel =
    mongoose.models.order ||
    mongoose.model("order", orderSchema);

export default orderModel;
