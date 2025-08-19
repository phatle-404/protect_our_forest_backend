import { userModel } from "../models/users.model.js";

// GET all users (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await userModel
      .find({ status: "active", isDeleted: { $ne: true } })
      .select("-password -refreshTokens");

    res.status(200).json(users);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi máy chủ khi lấy danh sách người dùng." });
  }
};


// GET user by ID
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.query;
    const user = await userModel
      .findOne({ userId, status: "active", isDeleted: { $ne: true } })
      .select("-password -refreshTokens");

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }

    res.status(200).json({message: "Lấy thông tin người dùng thành công.", user: user});
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi máy chủ khi lấy thông tin người dùng." });
  }
};


// GET users by address (filter theo province và district)
export const getUserByAddress = async (req, res) => {
  try {
    const { province, district } = req.query;

    if (!province || !district) {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp tỉnh/thành phố và quận." });
    }

    const users = await userModel
      .find({
        "address.province": province,
        "address.district": district,
        status: "active",
        isDeleted: { $ne: true },
      })
      .select("-password -refreshTokens");

    if (!users.length) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng theo địa chỉ." });
    }

    res.status(200).json(users);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi máy chủ khi tìm người dùng theo địa chỉ." });
  }
};


// UPDATE user by ID
export const updateUserById = async (req, res) => {
  try {
    const updateData = req.body;
    const { userId } = req.params;
    // Ngăn việc cập nhật mật khẩu qua endpoint này để bảo mật
    if (updateData.password) {
      delete updateData.password;
    }

    const updatedUser = await userModel
      .findOneAndUpdate({ userId }, updateData, { new: true })
      .select("-password -refreshTokens");

    if (!updatedUser) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng để cập nhật." });
    }

    res
      .status(200)
      .json({ message: "Cập nhật người dùng thành công.", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Lỗi máy chủ khi cập nhật người dùng." });
  }
};

// DELETE user by ID (Admin only) - Soft delete
export const deleteUserById = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "Thiếu userId trong yêu cầu." });
    }

    const deletedUser = await userModel
      .findOneAndUpdate(
        { userId },
        {
          isDeleted: true,
          deletedAt: new Date(),
          status: "disabled",
        },
        { new: true }
      )
      .select("-password -refreshTokens");

    if (!deletedUser) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng để xóa." });
    }

    res.status(200).json({
      message: "Xóa người dùng thành công (ẩn tài khoản).",
      user: deletedUser,
    });
  } catch (error) {
    console.error("[deleteUserById]", error);
    res.status(500).json({ message: "Lỗi máy chủ khi xóa người dùng." });
  }
};
