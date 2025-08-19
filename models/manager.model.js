// Models chứa thông tin gửi yêu cầu
import mongoose from "mongoose";

const managerSchema = new mongoose.Schema({
  managerId: { type: String, required: true, unique: true },
  managerName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  hasAvatar: { type: Boolean, default: false },
  avatar: {
    data: Buffer,
    type: String,
    size: Number,
  },
  managementAuthority: { type: String, required: true },
  address: {
    province: { type: String },
    district: { type: String },
  },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: null },
  status: {
    type: String,
    enum: ["active", "blocked", "disabled"],
    default: "active",
  },
  createdOn: { type: Date, default: Date.now },
  updatedOn: { type: Date, default: Date.now },
  
});

export const managerModel = mongoose.model("Manager", managerSchema);
