import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  getUserByAddress
} from '../controllers/user.controller.js';

import authMiddleware from '../middleware/auth.middleware.js';
import adminMiddleware from '../middleware/admin.middleware.js';

const userRouter = express.Router();

// Lấy tất cả user (Chỉ admin), 
userRouter.get('/get-all', authMiddleware, adminMiddleware, getAllUsers);

// Lấy user theo userId 
userRouter.get('/get-by-id', authMiddleware, getUserById);

// Cập nhật user theo userId
userRouter.put('/update-by-id/:userId', authMiddleware, updateUserById);

// Xoá user theo userId (Chỉ admin), adminMiddleware
userRouter.delete('/delete-by-id', authMiddleware, adminMiddleware, deleteUserById);

// Tìm user theo địa chỉ (Chỉ admin), adminMiddleware
userRouter.get('/get-by-address', authMiddleware, getUserByAddress);

export default userRouter;