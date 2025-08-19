import {
    createApprovalRequest,
    getApprovalRequestsByUserId,
    getApprovalRequestsByManagerId,
    updateApprovalRequestStatus,
    deleteApprovalRequest
} from "../controllers/request.controller.js";

import express, { request } from "express";

const requestRouter = express.Router();

requestRouter.post("/create-request", createApprovalRequest);
requestRouter.get("/requests-by-user", getApprovalRequestsByUserId);
requestRouter.get("/requests-by-manager", getApprovalRequestsByManagerId);
requestRouter.patch("/update-status", updateApprovalRequestStatus);
requestRouter.delete("/delete-request", deleteApprovalRequest);

export default requestRouter;