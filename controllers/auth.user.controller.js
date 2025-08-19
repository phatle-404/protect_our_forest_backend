import { userModel } from "../models/users.model.js";
import { otpModel } from "../models/otp.model.js";
import nodemailer from "nodemailer";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  const { email, password, userName, address } = req.body;

  try {
    const existingUser = await userModel.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email đã tồn tại." });

    const otpRecord = await otpModel.findOne({ email });
    if (!otpRecord)
      return res.status(400).json({ message: "Vui lòng xác thực OTP trước." });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new userModel({
      email,
      password: hashedPassword,
      userName,
      address,
      failedAttempts: 0,
      isBlocked: false,
      userId: new mongoose.Types.ObjectId().toString(),
    });

    await newUser.save();
    await otpModel.deleteOne({ email }); // xoá OTP sau khi dùng

    res.status(201).json({ message: "Đăng ký thành công." });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ message: error.message });
  }
};

// Tạo token truy cập và token làm mới
// Hàm này sẽ được sử dụng trong quá trình đăng nhập
const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXP || "1d",
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXP || "7d",
  });
};

// Đăng nhập người dùng
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Email hoặc mật khẩu sai." });
    }

    // Kiểm tra trạng thái tài khoản
    if (user.status === "blocked") {
      return res.status(403).json({
        message: "Tài khoản đã bị khoá do đăng nhập sai quá nhiều lần.",
      });
    }

    if (user.status === "disabled") {
      return res
        .status(403)
        .json({ message: "Tài khoản này đã bị vô hiệu hoá." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      // Tăng số lần sai
      user.failedAttempts = (user.failedAttempts || 0) + 1;

      // Khoá tài khoản nếu sai 5 lần
      if (user.failedAttempts >= 5) {
        user.status = "blocked";
      }

      await user.save();

      const remaining = Math.max(0, 5 - user.failedAttempts);
      return res.status(400).json({
        message: `Email hoặc mật khẩu sai. Bạn còn ${remaining} lần thử.`,
      });
    }

    // ✅ Đăng nhập thành công: reset lại số lần sai
    user.failedAttempts = 0;

    const accessToken = generateAccessToken(user.userId);
    const refreshToken = generateRefreshToken(user.userId);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 15 * 60 * 1000, // 15 phút
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "Lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
    });

    user.refreshTokens.push(refreshToken);
    await user.save();

    const userObj = user.toObject();
    delete userObj.refreshTokens;

    return res.status(200).json({
      message: "Đăng nhập thành công.",
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: userObj,
    });
  } catch (error) {
    console.error("Lỗi trong login:", error);
    return res.status(500).json({ message: "Lỗi máy chủ." });
  }
};

//Yêu cầu mã OTP
export const requestOtp = async (req, res) => {
  const { email } = req.body;

  try {
    // kiểm tra tồn tại
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email đã được sử dụng." });
    }

    // tạo OTP ngẫu nhiên 6 số
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await otpModel.findOneAndUpdate(
      { email },
      { otp, createdAt: new Date() },
      { upsert: true, new: true }
    );

    // gửi email (giả sử dùng Gmail)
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

//Xác minh mã OTP
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const record = await otpModel.findOne({ email });
    if (!record || record.otp !== otp) {
      return res
        .status(400)
        .json({ message: "Mã OTP không hợp lệ hoặc đã hết hạn." });
    }

    res.json({ message: "Xác thực OTP thành công." });
  } catch (error) {
    res.status(500).json({ message: "Xác minh thất bại." });
  }
};

// Làm mới access token
export const requestAccessToken = async (req, res) => {
  const refreshToken = req.cookies ? req.cookies.refreshToken : req.headers['Authorization']?.split(' ')[1];
  if (!refreshToken) {
    return res.status(401).json({ message: "Không có refresh token." });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await userModel.findOne({ userId: decoded.userId });

    if (!user || !user.refreshTokens.includes(refreshToken)) {
      return res.status(403).json({ message: "Refresh token không hợp lệ." });
    }

    const newAccessToken = jwt.sign(
      { userId: user.userId },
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

    res
      .status(200)
      .json({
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
export const requestRefreshToken = async (req, res) => {
  const oldRefreshToken = req.cookies ? req.cookies.refreshToken : req.headers['Authorization']?.split(' ')[1];

  if (!oldRefreshToken) {
    return res.status(401).json({ message: "Không có refresh token." });
  }

  try {
    const decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await userModel.findOne({ userId: decoded.userId });

    if (!user || !user.refreshTokens.includes(oldRefreshToken)) {
      return res.status(403).json({ message: "Refresh token không hợp lệ." });
    }

    // Tạo token mới
    const newAccessToken = jwt.sign(
      { userId: user.userId },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXP || "15m" }
    );

    const newRefreshToken = jwt.sign(
      { userId: user.userId },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_EXP || "7d" }
    );

    // Cập nhật danh sách refreshTokens
    user.refreshTokens = user.refreshTokens.filter(
      (token) => token !== oldRefreshToken
    );
    user.refreshTokens.push(newRefreshToken);
    await user.save();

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

    return res
      .status(200)
      .json({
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

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: "Không có refresh token." });
    }

    // Tìm user có refresh token này
    const user = await userModel.findOne({ refreshTokens: refreshToken });
    if (user) {
      user.refreshTokens = user.refreshTokens.filter(
        (token) => token !== refreshToken
      );
      await user.save();
    }

    // Khi xóa cookie, cần cung cấp các tùy chọn giống như khi tạo ra nó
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
