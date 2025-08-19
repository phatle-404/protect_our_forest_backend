// Models chứa thông tin gửi yêu cầu
import mongoose from "mongoose";
const { Schema, model } = mongoose;
const COLLECTION_NAME = "requests";

const requestSchema = new Schema(
  {
    requestId: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    farmlandId: { type: String, required: true },
    managerId: { type: String, required: true },

    action: {
      type: String,
      enum: ["create", "update", "delete"],
      required: true,
    },
    newData: { type: Object }, // dữ liệu mới nếu action là create/update
    oldData: { type: Object }, // dữ liệu cũ nếu action là update/delete

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    message: { type: String, default: "" }, // lý do nếu từ chối
    reviewedAt: { type: Date, default: null },
  },
  {
    collection: COLLECTION_NAME,
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

export const requestModel = model("Request", requestSchema);