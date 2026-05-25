import { Router } from "express";
import { createCommunity } from "../controllers/communitiesController.js";

export const communitiesRouter = Router();

communitiesRouter("/create", createCommunity);
