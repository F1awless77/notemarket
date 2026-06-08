import { Router } from "express";
import {
  saveThread,
  unsaveThread,
  getSavedThreads,
  isThreadSaved,
} from "../controllers/favoritesController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const favoritesRouter = Router();

favoritesRouter.post("/save", checkAuthMiddleware, saveThread);
favoritesRouter.delete("/unsave/:thread_uuid", checkAuthMiddleware, unsaveThread);
favoritesRouter.get("/saved", checkAuthMiddleware, getSavedThreads);
favoritesRouter.get("/check/:thread_uuid", checkAuthMiddleware, isThreadSaved);
