import mongoose from "mongoose";
const { Schema, model } = mongoose;

const farmlandSchema = new Schema(
  {
    farmlandId: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    farmlandName: { type: String, required: true },
    area: { type: Number, required: true },
    registerDate: { type: Date, default: Date.now },
    startDate: { type: Date, default: null },
    exprDate: { 
      type: Date, 
      default: function() {
        const start = this.startDate ? new Date(this.startDate) : new Date();
        return new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000)
      },
    },
    intersectionArea: { type: Number, default: 0 },
    intersectionForest: { type: String, default: "" },
    createByCamera: { type: Boolean, default: false },
    locations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Location" }],
    state: {
      type: String,
      enum: ["pending", "approved", "warning"],
      default: "pending",
    },
  },
  {
    timestamps: true,
    collection: "farmlands",
  }
);

export const farmlandModel = model("Farmland", farmlandSchema);
