import mongoose from "mongoose";
const { Schema, model } = mongoose;
const COLLECTION_NAME = "users";
// Declare the Schema of the Mongo model
const userSchema = new Schema(
  {
    userId: { type: String, unique: true }, //required: true
    userName: { type: String }, //required: true
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phoneNumber: { type: String, default: "" },
    address: {
      province: { type: String },
      district: { type: String },
    },
    failedAttempts: { type: Number, default: 0 },
    isBlocked: { type: Boolean, default: false },
    refreshTokens: { type: [String], default: [] },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // Trạng thái tài khoản
    status: {
      type: String,
      enum: ["active", "blocked", "disabled"],
      default: "active",
    },

    // Dùng soft delete
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  {
    collection: COLLECTION_NAME,
    timestamps: {
      createdAt: "createdOn",
      updatedAt: "updatedOn",
    },
  }
);

//Export the model
export const userModel = model("User", userSchema);
