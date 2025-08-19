import {
  login,
  register,
  requestOtp,
  verifyOtp,
  requestAccessToken,
  requestRefreshToken,
  logout
} from "../controllers/auth.user.controller.js";
import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";

const authRouter = express.Router();

authRouter.post("/login", login);
authRouter.post("/register", register);
authRouter.post("/request-otp", requestOtp);
authRouter.post("/verify-otp", verifyOtp);
authRouter.post("/access-token", requestAccessToken);
authRouter.post("/refresh-token", requestRefreshToken);
authRouter.post("/logout", authMiddleware, logout);

export default authRouter;