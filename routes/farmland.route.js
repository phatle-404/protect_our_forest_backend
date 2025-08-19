import {
  createFarmland,
  getAllFarmlands,
  getFarmlandById,
  updateFarmland,
  deleteFarmland,
  getFarmlandByUserId,
  getFarmlandByAddress,
} from '../controllers/farmland.controller.js';

import multer from 'multer';
import express from 'express';
import authMiddleware from "../middleware/auth.middleware.js";

const farmlandRouter = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

farmlandRouter.use(authMiddleware);

farmlandRouter.post('/create-farmland', upload.any(), createFarmland);

farmlandRouter.get('/get-all-farmlands', getAllFarmlands);
farmlandRouter.get('/get-farmland-by-id', getFarmlandById);
farmlandRouter.get('/get-farmland-by-user', getFarmlandByUserId);
farmlandRouter.get('/get-farmland-by-address', getFarmlandByAddress);

farmlandRouter.put('/update-farmland/:farmlandId', updateFarmland);
farmlandRouter.delete('/delete-farmland', deleteFarmland);

export default farmlandRouter;