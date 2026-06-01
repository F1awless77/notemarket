import { Router } from "express";
import { searchCommunities } from "../controllers/searchController.js";
import {
  createCommunity,
  getCommunityInfo,
} from "../controllers/communitiesController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const communitiesRouter = Router();

communitiesRouter.post("/create", checkAuthMiddleware, createCommunity);
communitiesRouter.get("/search", searchCommunities);
communitiesRouter.get("/:uuid", getCommunityInfo);
