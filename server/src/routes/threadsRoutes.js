import { Router } from "express";
import {
  createThread,
  getThread,
  getThreadsByCommunityUUID,
  changeThreadStatus,
  deleteThread,
} from "../controllers/threadsController.js";
import { searchThreads } from "../controllers/searchController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const threadsRouter = Router();

threadsRouter.post("/create", checkAuthMiddleware, createThread);
threadsRouter.get("/search", searchThreads);
threadsRouter.get("/get/:uuid", getThreadsByCommunityUUID);
threadsRouter.get("/:uuid", getThread);
threadsRouter.patch("/status/:uuid", checkAuthMiddleware, changeThreadStatus);
threadsRouter.delete("/delete/:uuid", checkAuthMiddleware, deleteThread);
