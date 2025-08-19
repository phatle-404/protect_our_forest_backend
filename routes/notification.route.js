import express from "express";
import {
  createNotification,
  getNotificationsByUserId,
  markNotificationAsRead,
  deleteNotificationById,
} from "../controllers/notification.controller.js";

const notificationRouter = express.Router();

notificationRouter.post("/create", createNotification);
notificationRouter.get("/by-user", getNotificationsByUserId); 
notificationRouter.patch("/mark-as-read", markNotificationAsRead);
notificationRouter.delete("/delete", deleteNotificationById);

export default notificationRouter;
