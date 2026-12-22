
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";
import Razorpay from "razorpay";
import crypto from "crypto";

const currency = "usd";
const deliveryCharges = 10;

const ALLOWED_STATUSES = [
    "Payment Pending",
    "Order Placed",
    "Packing",
    "Shipped",
    "Out for delivery",
    "Delivered",
];

const stripe = process.env.STRIPE_SECRET_KEY
    ? new Stripe(process.env.STRIPE_SECRET_KEY)
    : null;


// COD ORDER
export const placeOrder = async (req, res) => {
    try {
        const { items, amount, address } = req.body;
        const userId = req.userId;

        if (
            !items?.length ||
            !address ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order information",
            });
        }

        const newOrder = new orderModel({
            userId,
            items,
            address,
            amount: Number(amount),
            paymentMethod: "COD",
            payment: false,
            status: "Order Placed",
            date: Date.now(),
        });

        await newOrder.save();

        await userModel.findByIdAndUpdate(userId, {
            cartData: {},
        });

        return res.json({
            success: true,
            message: "Order Placed",
        });

    } catch (error) {
        console.log("COD Order Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// STRIPE ORDER
export const placeOrderStripe = async (req, res) => {
    try {
        if (!stripe) {
            return res.status(500).json({
                success: false,
                message: "Stripe is not configured",
            });
        }

        const { items, amount, address } = req.body;
        const userId = req.userId;
        const origin = req.headers.origin;

        if (
            !items?.length ||
            !address ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order information",
            });
        }

        const newOrder = new orderModel({
            userId,
            items,
            address,
            amount: Number(amount),
            paymentMethod: "Stripe",
            payment: false,
            status: "Payment Pending",
            date: Date.now(),
        });

        await newOrder.save();

        const line_items = items.map((item) => ({
            price_data: {
                currency,
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(Number(item.price) * 100),
            },
            quantity: item.quantity,
        }));

        line_items.push({
            price_data: {
                currency,
                product_data: {
                    name: "Delivery Charges",
                },
                unit_amount: deliveryCharges * 100,
            },
            quantity: 1,
        });

        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
            line_items,
            mode: "payment",
        });

        return res.json({
            success: true,
            session_url: session.url,
        });

    } catch (error) {
        console.log("Stripe Order Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// VERIFY STRIPE PAYMENT
export const verifyStripe = async (req, res) => {
    try {
        const { orderId, success } = req.body;
        const userId = req.userId;

        const order = await orderModel.findOne({
            _id: orderId,
            userId,
            paymentMethod: "Stripe",
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (success === "true") {
            order.payment = true;
            order.status = "Order Placed";

            await order.save();

            await userModel.findByIdAndUpdate(userId, {
                cartData: {},
            });

            return res.json({
                success: true,
                message: "Payment verified",
            });
        }

        await orderModel.findByIdAndDelete(orderId);

        return res.json({
            success: false,
            message: "Payment cancelled",
        });

    } catch (error) {
        console.log("Stripe Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// CREATE RAZORPAY ORDER
export const placeOrderRazorpay = async (req, res) => {
    try {
        const { items, amount, address } = req.body;
        const userId = req.userId;

        if (
            !items?.length ||
            !address ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order information",
            });
        }

        if (
            !process.env.RAZORPAY_KEY_ID ||
            !process.env.RAZORPAY_KEY_SECRET
        ) {
            return res.status(500).json({
                success: false,
                message: "Razorpay keys are missing in backend environment",
            });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(Number(amount) * 100),
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        });

        const newOrder = new orderModel({
            userId,
            items,
            address,
            amount: Number(amount),
            paymentMethod: "Razorpay",
            payment: false,
            status: "Payment Pending",
            razorpayOrderId: razorpayOrder.id,
            date: Date.now(),
        });

        await newOrder.save();

        return res.json({
            success: true,
            order: razorpayOrder,
            key: process.env.RAZORPAY_KEY_ID,
        });

    } catch (error) {
        console.log("Razorpay Create Order Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// VERIFY RAZORPAY PAYMENT
export const verifyRazorpay = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        const userId = req.userId;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Missing payment verification details",
            });
        }

        const order = await orderModel.findOne({
            userId,
            razorpayOrderId: razorpay_order_id,
            paymentMethod: "Razorpay",
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (order.payment) {
            return res.json({
                success: true,
                message: "Payment already verified",
            });
        }

        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const signatureBuffer = Buffer.from(generatedSignature, "hex");
        const receivedBuffer = Buffer.from(razorpay_signature, "hex");

        const isAuthentic =
            signatureBuffer.length === receivedBuffer.length &&
            crypto.timingSafeEqual(signatureBuffer, receivedBuffer);

        if (!isAuthentic) {
            return res.status(400).json({
                success: false,
                message: "Payment verification failed",
            });
        }

        order.payment = true;
        order.razorpayPaymentId = razorpay_payment_id;
        order.status = "Order Placed";

        await order.save();

        await userModel.findByIdAndUpdate(userId, {
            cartData: {},
        });

        return res.json({
            success: true,
            message: "Payment verified and order placed successfully",
        });

    } catch (error) {
        console.log("Razorpay Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ALL ORDERS FOR ADMIN
export const allOrders = async (req, res) => {
    try {
        const orders = await orderModel
            .find({})
            .sort({ date: -1 });

        return res.json({
            success: true,
            orders,
        });

    } catch (error) {
        console.log("Admin Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// USER ORDERS
export const userOrders = async (req, res) => {
    try {
        const userId = req.userId;

        const orders = await orderModel
            .find({ userId })
            .sort({ date: -1 });

        return res.json({
            success: true,
            orders,
        });

    } catch (error) {
        console.log("User Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// UPDATE ORDER STATUS
export const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;

        if (!orderId || !status) {
            return res.status(400).json({
                success: false,
                message: "Order ID and status are required",
            });
        }

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status",
            });
        }

        const updatedOrder = await orderModel.findByIdAndUpdate(
            orderId,
            {
                $set: {
                    status,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order: updatedOrder,
        });

    } catch (error) {
        console.log("Update Status Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
