
import express from "express";
import cors from "cors";
import "dotenv/config";

import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";

import userRouter from "./routes/userRoutes.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";

const app = express();
const port = process.env.PORT || 4000;

app.use(express.json());
app.use(cors());

// Initialize services once per running server instance
let initializationPromise;

const initializeServices = () => {
  if (!initializationPromise) {
    initializationPromise = Promise.all([
      connectDB(),
      connectCloudinary(),
    ]).catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
};

// Initialize services before handling API requests
app.use(async (req, res, next) => {
  try {
    await initializeServices();
    next();
  } catch (error) {
    console.error("Service initialization failed:", error);
    res.status(500).json({
      success: false,
      message: "Server initialization failed",
    });
  }
});

// API endpoints
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/", (req, res) => {
  res.send("API WORKING ❤️");
});

// Local development
if (!process.env.VERCEL) {
  initializeServices()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server started on http://localhost:${port} ❤️`);
      });
    })
    .catch((error) => {
      console.error("Backend initialization failed:", error);
      process.exit(1);
    });
}

export default app;
