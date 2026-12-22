
import express from "express";

import {
    placeOrder,
    placeOrderStripe,
    verifyStripe,
    placeOrderRazorpay,
    verifyRazorpay,
    allOrders,
    userOrders,
    updateStatus,
} from "../controllers/orderController.js";

import authUser from "../middleware/auth.js";
import authAdmin from "../middleware/adminAuth.js";

const orderRouter = express.Router();

// ================= CUSTOMER ROUTES =================

// Fetch logged-in customer's orders
orderRouter.post("/userorders", authUser, userOrders);

// Place COD order
orderRouter.post("/place", authUser, placeOrder);

// Stripe payment
orderRouter.post("/stripe", authUser, placeOrderStripe);

// Verify Stripe payment
orderRouter.post("/verifyStripe", authUser, verifyStripe);

// Razorpay payment
orderRouter.post("/razorpay", authUser, placeOrderRazorpay);

// Verify Razorpay payment
orderRouter.post("/verifyRazorpay", authUser, verifyRazorpay);


// ================= ADMIN ROUTES =================

// Fetch all customer orders
orderRouter.post("/list", authAdmin, allOrders);

// Update order status
orderRouter.post("/status", authAdmin, updateStatus);

export default orderRouter;
