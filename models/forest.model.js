import mongoose from "mongoose";
const { Schema, model } = mongoose;
const COLLECTION_NAME = "forests";

// Declare the Schema of the Mongo model
const forestSchema = new Schema(
  {
    forestId: { type: String, unique: true }, // required: true
    forestName: { type: String, required: true },
    forestOriginalName: { type: String, required: true },
    yearLastUpdated: { type: Number, required: true }, 
    managementAuthority: { type: String, required: true },
    reportedArea: { type: Number, required: true }, // diện tích báo cáo
    intersectionArea: { type: Number, default: 0 }, // diện tích giao cắt với các vùng canh tác
    intersectionFarmlands: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Farmland",
      },
    ],
    geojson: { type: Object, required: true, default: {}}, // GeoJSON dữ liệu rừng
    province: { type: String, required: true }, //sublocation
    countries: { type: String, required: true },
    designation: { type: String, required: true }, // phân loại rừng
  },
  {
    collection: COLLECTION_NAME,
    timestamps: {
      createdAt: "createdOn",
      updatedAt: "updatedOn",
    },
  }
);

export const forestModel = model("Forest", forestSchema);
