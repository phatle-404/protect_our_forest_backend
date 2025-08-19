import { farmlandModel } from "../models/farmland.model.js";
import { locationModel } from "../models/location.model.js";
import { userModel } from "../models/users.model.js";
import { v4 as uuidv4 } from "uuid";

// CREATE farmland with locations
export const createFarmland = async (req, res) => {
  try {
    const {
      userId,
      farmlandName,
      area,
      registerDate,
      startDate,
      exprDate,
      intersectionArea,
      intersectionForest,
      createByCamera,
      state,
      countDown,
      locations, // Đây sẽ là một chuỗi JSON
    } = req.body;

    const pictures = req.files || []; // mảng file do multer trả về
    const farmlandId = uuidv4();

    let parsedLocations = [];
    if (typeof locations === "string") {
      parsedLocations = JSON.parse(locations);
    } else if (Array.isArray(locations)) {
      parsedLocations = locations;
    }

    // Tạo location documents
    const locationDocs = await Promise.all(
      parsedLocations.map(async (loc, index) => {
        // ghép ảnh theo index
        const newLoc = new locationModel({
          locationId: uuidv4(),
          farmlandId,
          imagePath: loc.imagePath,
          latitude: loc.latitude,
          longitude: loc.longitude,
          timeTakeLocation: loc.timeTakeLocation,
        });
        return await newLoc.save();
      })
    );

    const newFarmland = new farmlandModel({
      farmlandId,
      userId,
      farmlandName,
      area: area ? Number(area) : 0, // ép kiểu số nếu cần, mặc định 0
      registerDate: registerDate ? new Date(registerDate) : new Date(), // mặc định ngày hiện tại nếu null
      startDate: startDate ? new Date(startDate) : null, // cho phép null
      exprDate: exprDate ? new Date(exprDate) : null, // cho phép null
      intersectionArea: intersectionArea ? Number(intersectionArea) : 0,
      intersectionForest: intersectionForest,
      createByCamera: !!createByCamera,
      state: state || "pending", // hoặc giá trị mặc định
      countDown: countDown ? Number(countDown) : 0,
      locations: locationDocs.map((loc) => loc._id),
    });

    await newFarmland.save();

    res.status(201).json({
      message: "Tạo vùng canh tác thành công.",
      farmland: newFarmland,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ all farmlands
export const getAllFarmlands = async (req, res) => {
  try {
    const farmlands = await farmlandModel.find().populate({
      path: "locations",
    });

    res.status(200).json(farmlands);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ farmland by ID
export const getFarmlandById = async (req, res) => {
  try {
    const { farmlandId } = req.query;

    const farmland = await farmlandModel
      .findOne({ farmlandId })
      .populate("locations");

    if (!farmland) {
      return res.status(404).json({ message: "Không tìm thấy vùng canh tác." });
    }

    res.status(200).json({
      message: "Lấy thông tin vùng canh tác thành công.",
      farmland: farmland,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ farmlands by user ID
export const getFarmlandByUserId = async (req, res) => {
  try {
    const { userId } = req.query;

    // Tìm các vùng của user và populate location
    const farmlands = await farmlandModel.find({ userId }).populate({
      path: "locations",
    });

    res.status(200).json(farmlands);
  } catch (err) {
    console.error("[getFarmlandByUserId]", err);
    res.status(500).json({ message: err.message });
  }
};

export const getFarmlandByAddress = async (req, res) => {
  try {
    const { province, district } = req.query;

    if (!province || !district) {
      return res.status(400).json({ message: "Thiếu province hoặc district" });
    }

    // 1️⃣ Lấy danh sách userId của những user có địa chỉ trùng
    const users = await userModel.find(
      {
        "address.province": province,
        "address.district": district,
      },
      { userId: 1, _id: 0 } // chỉ lấy userId
    );

    if (!users.length) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy user nào ở khu vực này." });
    }

    const userIds = users.map((u) => u.userId);

    // 2️⃣ Lấy tất cả farmland của những user này
    const farmlands = await farmlandModel
      .find({ userId: { $in: userIds } })
      .populate("locations");

    if (!farmlands.length) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy vùng canh tác nào ở khu vực này." });
    }

    // 3️⃣ Trả về dạng mảng
    res.status(200).json({
      message: "Lấy thông tin vùng canh tác thành công.",
      farmlands, // ✅ mảng
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE farmland
export const updateFarmland = async (req, res) => {
  try {
    const { farmlandId } = req.params;
    const updateData = req.body;

    // Nếu có cập nhật danh sách locations
    if (updateData.locations && Array.isArray(updateData.locations)) {
      await Promise.all(
        updateData.locations.map(async (loc) => {
          const updateLocationData = {
            hasPicture: !!loc.picture,
            longitude: loc.longitude,
            latitude: loc.latitude,
            timeTakeLocation: loc.timeTakeLocation,
          };

          // Nếu có ảnh thì chuyển base64 -> buffer
          if (loc.picture?.data) {
            updateLocationData.picture = {
              data: Buffer.from(loc.picture.data, "base64"),
              type: loc.picture.type,
              size: loc.picture.size,
            };
          }

          await locationModel.findOneAndUpdate(
            { locationId: loc.locationId },
            updateLocationData
          );
        })
      );

      // Không truyền `locations` vào farmlandModel vì đó là mảng ObjectId
      delete updateData.locations;
    }

    // Cập nhật thông tin vùng canh tác
    const updatedFarmland = await farmlandModel.findOneAndUpdate(
      { farmlandId },
      updateData,
      { new: true }
    );

    if (!updatedFarmland) {
      return res.status(404).json({ message: "Không tìm thấy vùng canh tác." });
    }

    res.status(200).json({
      message: "Cập nhật vùng canh tác thành công.",
      farmland: updatedFarmland,
    });
  } catch (err) {
    console.error("[updateFarmland]", err);
    res.status(500).json({ message: err.message });
  }
};

// DELETE farmland + associated locations
export const deleteFarmland = async (req, res) => {
  try {
    const { farmlandId } = req.query;

    const farmland = await farmlandModel.findOneAndDelete({ farmlandId });
    if (!farmland) {
      return res.status(404).json({ message: "Không tìm thấy vùng canh tác." });
    }

    await locationModel.deleteMany({ farmlandId });

    res.status(200).json({ message: "Xóa vùng và các vị trí thành công." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
