import express from 'express';
import {
  registerManager,
  loginManager,
  requestOtpManager,
  verifyOtpManager,
    requestAccessTokenManager,
    requestRefreshTokenManager,
    logoutManager

} from '../controllers/auth.manager.controller.js';

import authMiddleware from '../middleware/auth.middleware.js';

const managerRouter = express.Router();

managerRouter.post("/login", loginManager);
managerRouter.post("/register", registerManager);
managerRouter.post("/request-otp", requestOtpManager);
managerRouter.post("/verify-otp", verifyOtpManager);
managerRouter.post("/access-token", requestAccessTokenManager);
managerRouter.post("/refresh-token", requestRefreshTokenManager);
managerRouter.post("/logout", authMiddleware, logoutManager);

export default managerRouter;