import express from "express";
import {
  createForest,
  getAllForests,
  getForestById,
  getForestsByAddress,
  updateForest,
} from "../controllers/forest.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import adminMiddleware from "../middleware/admin.middleware.js";

const forestRouter = express.Router();
forestRouter.use(authMiddleware)

forestRouter.post("/create", adminMiddleware, createForest); //chỉ cho admin

forestRouter.get("/get-all-forests", getAllForests);
forestRouter.get("/get-forest-by-id", getForestById);
forestRouter.get("/get-forests-by-address", getForestsByAddress);

forestRouter.patch("/update-forest/:forestId", updateForest); //chỉ cho admin (phê duyệt giao cắt)

export default forestRouter;
