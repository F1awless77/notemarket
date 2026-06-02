import { Router } from "express";
import { getUserProfile } from "../controllers/usersController.js";
import { searchUsers } from "../controllers/searchController.js";

export const usersRouter = Router();

usersRouter.get("/search", searchUsers);
usersRouter.get("/:uuid", getUserProfile);
