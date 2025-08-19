import { managerModel } from "../models/manager.model.js";

// GET user by ID
export const getManagerById = async (req, res) => {
  try {
    const { managerId } = req.query;
    const manager = await managerModel
      .findOne({ managerId, status: "active"})
      .select("-password -refreshTokens");

    if (!manager) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }

    res.status(200).json(manager);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi máy chủ khi lấy thông tin người dùng." });
  }
};


// GET users by address (filter theo province và district)
export const getManagerByManagementAuthority = async (req, res) => {
  try {
    const { managementAuthority } = req.query;

    if (!managementAuthority ) {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp tỉnh/thành phố và quận." });
    }

    const managers = await managerModel
      .find({
        "managementAuthority": managementAuthority,
        status: "active",
      })
      .select("-password -refreshTokens");

    if (!managers.length) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng theo địa chỉ." });
    }

    res.status(200).json(managers);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi máy chủ khi tìm người dùng theo địa chỉ." });
  }
};


// UPDATE user by ID
export const updateManagerById = async (req, res) => {
  try {
    const updateData = req.body;
    const { managerId } = req.params;
    // Ngăn việc cập nhật mật khẩu qua endpoint này để bảo mật
    if (updateData.password) {
      delete updateData.password;
    }

    const updatedManager = await managerModel
      .findOneAndUpdate({ managerId }, updateData, { new: true })
      .select("-password -refreshTokens");

    if (!updatedManager) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng để cập nhật." });
    }

    res
      .status(200)
      .json({ message: "Cập nhật người dùng thành công.", user: updatedManager });
  } catch (error) {
    res.status(500).json({ message: "Lỗi máy chủ khi cập nhật người dùng." });
  }
};
