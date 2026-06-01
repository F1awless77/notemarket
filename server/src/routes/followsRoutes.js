import { Router } from "express";
import {
  followCommunity,
  unfollowCommunity,
  getFollowedCommunities,
  isFollowing,
} from "../controllers/followsController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const followsRouter = Router();

followsRouter.post("/follow", checkAuthMiddleware, followCommunity);
followsRouter.delete("/unfollow/:community_uuid", checkAuthMiddleware, unfollowCommunity);
followsRouter.get("/check/:community_uuid", checkAuthMiddleware, isFollowing);
followsRouter.get("/user/:user_id", getFollowedCommunities);
