
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import userModel from "../models/userModel.js";

// Generate JWT token
const createToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// ===============================
// USER REGISTRATION
// ===============================
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.json({
                success: false,
                message: "All fields are required",
            });
        }

        // Validate email
        if (!validator.isEmail(email)) {
            return res.json({
                success: false,
                message: "Please enter a valid email",
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.json({
                success: false,
                message: "Password must be at least 8 characters",
            });
        }

        // Check existing user
        const exists = await userModel.findOne({ email });

        if (exists) {
            return res.json({
                success: false,
                message: "User already exists",
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        const newUser = new userModel({
            name,
            email,
            password: hashedPassword,
        });

        const user = await newUser.save();

        // Generate token
        const token = createToken(user._id);

        return res.json({
            success: true,
            token,
            message: "Account created successfully",
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.json({
            success: false,
            message: error.message,
        });
    }
};

// ===============================
// USER LOGIN
// ===============================
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({
                success: false,
                message: "Email and password are required",
            });
        }

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({
                success: false,
                message: "User does not exist",
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.json({
                success: false,
                message: "Invalid credentials",
            });
        }

        // Generate token
        const token = createToken(user._id);

        return res.json({
            success: true,
            token,
            message: "Login successful",
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.json({
            success: false,
            message: error.message,
        });
    }
};

// ===============================
// ADMIN LOGIN
// ===============================
export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({
                success: false,
                message: "Email and password are required",
            });
        }

        if (
            email === process.env.ADMIN_EMAIL &&
            password === process.env.ADMIN_PASSWORD
        ) {
            const token = jwt.sign(
                email + password,
                process.env.JWT_SECRET
            );

            return res.json({
                success: true,
                token,
                message: "Admin login successful",
            });
        }

        return res.json({
            success: false,
            message: "Invalid credentials",
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        return res.json({
            success: false,
            message: error.message,
        });
    }
};
