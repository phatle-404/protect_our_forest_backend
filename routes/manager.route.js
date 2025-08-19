import express from 'express';
import {
  getManagerById,
  getManagerByManagementAuthority,
  updateManagerById,
} from '../controllers/manager.controller.js';

import authMiddleware from '../middleware/auth.middleware.js';

const managerRouter = express.Router();

// Lấy manager theo userId 
managerRouter.get('/get-by-id', authMiddleware, getManagerById);

// Lấy manager theo authority (province, district)
managerRouter.get('/get-by-management-authority', authMiddleware, getManagerByManagementAuthority);

// Cập nhật manager theo userId
managerRouter.put('/update-by-id/:managerId', authMiddleware, updateManagerById);

export default managerRouter;