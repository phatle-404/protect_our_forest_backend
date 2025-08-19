import mongoose from "mongoose";
const { Schema, model } = mongoose;

const locationSchema = new Schema(
  {
    locationId: { type: String, required: true, unique: true },
    farmlandId: { type: String, required: true },
    imagePath: { type: String, default: "" },
    longitude: { type: Number, required: true },
    latitude: { type: Number, required: true },
    timeTakeLocation: { type: Date, required: true },
  },
  {
    timestamps: true,
    collection: "locations",
  }
);

export const locationModel = model("Location", locationSchema);
