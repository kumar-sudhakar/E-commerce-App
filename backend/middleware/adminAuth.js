
import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
    try {
        const token = req.headers.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Not Authorized! Please login again.",
            });
        }

        const token_decode = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const adminToken = process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD;

        if (token_decode !== adminToken) {
            return res.status(401).json({
                success: false,
                message: "Not Authorized! Please login again.",
            });
        }

        next();

    } catch (error) {
        console.log("Admin Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin token. Please login again.",
        });
    }
};

export default adminAuth;
