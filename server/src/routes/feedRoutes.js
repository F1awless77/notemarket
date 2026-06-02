import { Router } from "express";
import { getFeed } from "../controllers/feedController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const feedRouter = Router();

feedRouter.get("/", checkAuthMiddleware, getFeed);
