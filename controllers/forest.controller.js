import { forestModel } from "../models/forest.model.js";

export const createForest = async (req, res) => {
  try {
    const forest = await forestModel.create(req.body);
    res.status(201).json(forest);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo rừng", error: error.message });
  }
};

export const getAllForests = async (req, res) => {
  try {
    const forests = await forestModel.find();
    res.status(200).json(forests);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy danh sách rừng", error: error.message });
  }
};

export const getForestById = async (req, res) => {
  try {
    const { id } = req.query;
    const forest = await forestModel.findById(id);
    if (!forest) {
      return res.status(404).json({ message: "Rừng không tồn tại" });
    }
    res.status(200).json(forest);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy rừng", error: error.message });
  }
};

export const getForestsByAddress = async (req, res) => {
  try {
    const { province } = req.query;
    const forests = await forestModel.find({
      province,
    });
    res.status(200).json(forests);
  } catch (error) {
    res.status(500).json({
      message: "Lỗi khi tìm kiếm rừng theo địa chỉ",
      error: error.message,
    });
  }
};

export const updateForest = async (req, res) => {
  try {
    const { forestId } = req.params;
    const updatedForest = await forestModel.findByIdAndUpdate(forestId, req.body, {
      new: true,
    });
    if (!updatedForest) {
      return res.status(404).json({ message: "Rừng không tồn tại" });
    }
    res.status(200).json(updatedForest);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi cập nhật rừng", error: error.message });
  }
};
