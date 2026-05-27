import { Router } from "express";
import {
  createThread,
  getThreadsByCommunityUUID
} from "../controllers/threadsController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const threadsRouter = Router();

threadsRouter.post("/create", checkAuthMiddleware, createThread);
threadsRouter.get("/get/:uuid", getThreadsByCommunityUUID);
