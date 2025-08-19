import mongoose from "mongoose";
const { Schema, model } = mongoose;
const COLLECTION_NAME = "notifications";

const notificationSchema = new Schema(
  {
    notificationId: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    title: { type: String, required: true, default: "" },
    body: { type: String, default: "" },
  },
  {
    collection: COLLECTION_NAME,
    timestamps: {
      createdAt: "createdOn",
      updatedAt: "updatedOn",
    },
  }
);

export const notificationModel = model("Notification", notificationSchema);
