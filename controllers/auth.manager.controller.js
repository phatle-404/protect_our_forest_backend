import { managerModel } from "../models/manager.model.js"; // Đổi tên file phù hợp
import { otpModel } from "../models/otp.model.js";
import nodemailer from "nodemailer";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const generateAccessToken = (managerId) => {
  return jwt.sign({ managerId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXP || "1d",
  });
};

const generateRefreshToken = (managerId) => {
  return jwt.sign({ managerId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXP || "7d",
  });
};

export const registerManager = async (req, res) => {
  const {
    email,
    password,
    managerName,
    phoneNumber,
    address,
    managementAuthority,
  } = req.body;

  try {
    const existing = await managerModel.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email đã tồn tại." });

    const otpRecord = await otpModel.findOne({ email });
    if (!otpRecord)
      return res.status(400).json({ message: "Vui lòng xác thực OTP trước." });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newManager = new managerModel({
      managerId: new mongoose.Types.ObjectId().toString(),
      managerName,
      email,
      password: hashedPassword,
      phoneNumber,
      managementAuthority,
      address,
      hasAvatar: false,
    });

    await newManager.save();
    await otpModel.deleteOne({ email });

    res.status(201).json({ message: "Đăng ký thành công." });
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    res.status(500).json({ message: "Đăng ký thất bại." });
  }
};
export const loginManager = async (req, res) => {
  const { email, password } = req.body;

  try {
    const manager = await managerModel.findOne({ email });

    if (!manager)
      return res.status(400).json({ message: "Email hoặc mật khẩu sai." });

    if (manager.status === "blocked")
      return res.status(403).json({ message: "Tài khoản bị khoá." });

    if (manager.status === "disabled")
      return res.status(403).json({ message: "Tài khoản bị vô hiệu hoá." });

    const isMatch = await bcrypt.compare(password, manager.password);
    if (!isMatch)
      return res.status(400).json({ message: "Email hoặc mật khẩu sai." });

    const accessToken = generateAccessToken(manager.managerId);
    const refreshToken = generateRefreshToken(manager.managerId);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      sameSite: "Lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const managerObj = manager.toObject();
    delete managerObj.password;

    res.status(200).json({
      message: "Đăng nhập thành công.",
      accessToken,
      refreshToken,
      manager: managerObj,
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
};
export const requestOtpManager = async (req, res) => {
  const { email } = req.body;

  try {
    const existing = await managerModel.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email đã được sử dụng." });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await otpModel.findOneAndUpdate(
      { email },
      { otp, createdAt: new Date() },
      { upsert: true, new: true }
    );

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Protect Our Forest" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Mã OTP xác minh tài khoản",
      text: `Mã xác nhận của bạn là: ${otp}`,
    });

    res.json({ message: "Mã OTP đã được gửi đến email." });
  } catch (error) {
    console.error("Lỗi gửi OTP:", error);
    res.status(500).json({ message: "Gửi OTP thất bại." });
  }
};
export const verifyOtpManager = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const record = await otpModel.findOne({ email });
    if (!record || record.otp !== otp)
      return res
        .status(400)
        .json({ message: "Mã OTP không hợp lệ hoặc đã hết hạn." });

    res.json({ message: "Xác thực OTP thành công." });
  } catch (error) {
    res.status(500).json({ message: "Xác minh thất bại." });
  }
};
// Làm mới access token
export const requestAccessTokenManager = async (req, res) => {
  const refreshToken = req.cookies
    ? req.cookies.refreshToken
    : req.headers["Authorization"]?.split(" ")[1];
  if (!refreshToken) {
    return res.status(401).json({ message: "Không có refresh token." });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const manager = await managerModel.findOne({ managerId: decoded.managerId });

    if (!manager || !manager.refreshTokens.includes(refreshToken)) {
      return res.status(403).json({ message: "Refresh token không hợp lệ." });
    }

    const newAccessToken = jwt.sign(
      { managerId: manager.managerId },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXP || "15m" }
    );

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "Lax",
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
      message: "Tạo access token mới thành công.",
      accessToken: newAccessToken,
    });
  } catch (error) {
    return res
      .status(403)
      .json({ message: "Refresh token hết hạn hoặc không hợp lệ." });
  }
};

//Làm mới refresh token
export const requestRefreshTokenManager = async (req, res) => {
  const oldRefreshToken = req.cookies
    ? req.cookies.refreshToken
    : req.headers["Authorization"]?.split(" ")[1];

  if (!oldRefreshToken) {
    return res.status(401).json({ message: "Không có refresh token." });
  }

  try {
    const decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET);
    const manager = await managerModel.findOne({ managerId: decoded.managerId });

    if (!manager || !manager.refreshTokens.includes(oldRefreshToken)) {
      return res.status(403).json({ message: "Refresh token không hợp lệ." });
    }

    // Tạo token mới
    const newAccessToken = jwt.sign(
      { managerId: manager.managerId },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXP || "15m" }
    );

    const newRefreshToken = jwt.sign(
      { managerrId: manager.managerId },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_EXP || "7d" }
    );

    // Cập nhật danh sách refreshTokens
    manager.refreshTokens = manager.refreshTokens.filter(
      (token) => token !== oldRefreshToken
    );
    manager.refreshTokens.push(newRefreshToken);
    await manager.save();

    // Gửi về cookie
    res
      .cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        sameSite: "Lax",
        maxAge: 15 * 60 * 1000,
      })
      .cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        sameSite: "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

    return res.status(200).json({
      message: "Tạo access & refresh token mới thành công.",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    return res
      .status(403)
      .json({ message: "Refresh token hết hạn hoặc không hợp lệ." });
  }
};

export const logoutManager = async (req, res) => {
  try {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
      path: "/",
    };

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    res.status(200).json({ message: "Đăng xuất thành công." });
  } catch (error) {
    res.status(500).json({ message: "Lỗi đăng xuất." });
  }
};
