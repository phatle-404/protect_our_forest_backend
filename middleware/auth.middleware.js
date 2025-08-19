import jwt from 'jsonwebtoken';
import { userModel } from '../models/users.model.js';

const authMiddleware = async (req, res, next) => {
  try {
    let token;

    if (req.headers['authorization']) {
      token = req.headers['authorization'].split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken; // Web
    }

    if (!token) {
      return res.status(401).json({ message: 'Thiếu token xác thực. Vui lòng đăng nhập.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    
    const user = await userModel.findOne({ userId: decoded.userId }).select('-password -refreshTokens');

    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại.' });
    }

    if (user.isBlocked) {
        return res.status(403).json({ message: 'Tài khoản đã bị chặn.' });
    }

    req.user = user; // Gắn đối tượng user vào request
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
};

export default authMiddleware;