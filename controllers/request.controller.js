import { v4 as uuidv4 } from "uuid";
import { userModel } from "../models/users.model.js";
import { managerModel } from "../models/manager.model.js";
import { requestModel } from "../models/request.model.js";

const getManagerForUser = async (userId) => {
  const user = await userModel.findOne({ userId });
  const address = user?.address; // ví dụ user có thông tin về xã/phường

  const manager = await managerModel.findOne({ address });

  return manager?.managerId;
};

export const createApprovalRequest = async (req, res) => {
  try {
    const { userId, farmlandId, action, newFarmland, oldFarmland, message } = req.body;
    const managerId = await getManagerForUser(userId); // lấy người quản lý tương ứng

    if (!managerId)
      return res
        .status(404)
        .json({ message: "Không tìm thấy quản lý vùng phù hợp." });

    const request = new requestModel({
      requestId: uuidv4(),
      farmlandId,
      userId,
      managerId,
      action,
      newFarmland,
      oldFarmland,
      message,
    });

    await request.save();
    res.status(201).json({ message: "Yêu cầu đã được gửi.", request });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi gửi yêu cầu", error: error.message });
  }
};

export const getApprovalRequestsByUserId = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ message: "Vui lòng cung cấp userId." });
    }
    const requests = await requestModel.find({ userId });

    if (!requests || requests.length === 0) {
      return res.status(404).json({ message: "Không có yêu cầu nào." });
    }

    res.status(200).json(requests);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy yêu cầu", error: error.message });
  }
};

export const getApprovalRequestsByManagerId = async (req, res) => {
  try {
    const { managerId } = req.query;
    if (!managerId) {
      return res.status(400).json({ message: "Vui lòng cung cấp managerId." });
    }
    const requests = await requestModel.find({ managerId });

    if (!requests || requests.length === 0) {
      return res.status(404).json({ message: "Không có yêu cầu nào." });
    }

    res.status(200).json(requests);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy yêu cầu", error: error.message });
  }
};

export const updateApprovalRequestStatus = async (req, res) => {
  try {
    const { requestId, status } = req.body;

    if (!requestId || !status) {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp requestId và status." });
    }

    const request = await requestModel.findOneAndUpdate({ requestId }, status, {
      new: true,
    });
    if (!request) {
      return res.status(404).json({ message: "Yêu cầu không tồn tại." });
    }

    res
      .status(200)
      .json({ message: "Trạng thái yêu cầu đã được cập nhật.", request });
  } catch (error) {
    res.status(500).json({
      message: "Lỗi khi cập nhật trạng thái yêu cầu",
      error: error.message,
    });
  }
};

export const deleteApprovalRequest = async (req, res) => {
  try {
    const { requestId } = req.body;

    const request = await requestModel.findOneAndDelete({ requestId });
    if (!request) {
      return res.status(404).json({ message: "Yêu cầu không tồn tại." });
    }
    res.status(200).json({ message: "Yêu cầu đã được xóa thành công." });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi xóa yêu cầu", error: error.message });
  }
};
