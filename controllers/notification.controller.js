import { notificationModel } from "../models/notification.model.js";
import { v4 as uuidv4 } from "uuid";

// Tạo thông báo mới
export const createNotification = async (req, res) => {
  console.log(req.body)
  try {
    const { userId, title, body, createAt, isRead } = req.body;

    const notificationId = uuidv4();
    const newNotification = new notificationModel({
      notificationId,
      userId,
      title,
      body,
      dateNotify: createAt || new Date(),
      isRead,
    });

    await newNotification.save();
    res
      .status(201)
      .json({ message: "Thông báo đã được tạo thành công.", notificationId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy danh sách thông báo theo userId
export const getNotificationsByUserId = async (req, res) => {
  try {
    const { userId } = req.query;
    const notifications = await notificationModel
      .find({ userId })
      .sort({ createdOn: -1 });
    res.status(200).json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Đánh dấu thông báo đã đọc
export const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.body;
    const updated = await notificationModel.findOneAndUpdate(
      { notificationId },
      { isRead: true },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Không tìm thấy thông báo." });
    }
    res.status(200).json({ message: "Đã đánh dấu là đã đọc.", notification: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xoá thông báo theo ID
export const deleteNotificationById = async (req, res) => {
  try {
    const { notificationId } = req.query;
    const deleted = await notificationModel.findOneAndDelete({ notificationId });
    if (!deleted) {
      return res.status(404).json({ message: "Không tìm thấy thông báo để xoá." });
    }
    res.status(200).json({ message: "Đã xoá thông báo thành công." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
