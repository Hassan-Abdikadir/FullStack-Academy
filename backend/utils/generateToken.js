import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

const generateToken = (res, userId) => {
    const token = jwt.sign({ id: userId }, config.JWT_SECRET || process.env.JWT_SECRET, {
        expiresIn: "30d",
    });

    // Set JWT as an HTTP-Only cookie (optional, but good for security)
    // If we just want to return it in JSON, we can skip the cookie part. 
    // Let's set it in cookie anyway also.
    res.cookie("jwt", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development", // Use secure cookies in production
        sameSite: "strict", // Prevent CSRF attacks
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    return token;
};

export default generateToken;
