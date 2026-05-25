import { Router } from "express";
import {
  createCommunity,
  getCommunityInfo,
} from "../controllers/communitiesController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const communitiesRouter = Router();

communitiesRouter("/create", checkAuthMiddleware, createCommunity);
communitiesRouter("/:uuid", getCommunityInfo);
