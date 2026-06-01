import { Router } from "express";
import { getUserProfile } from "../controllers/usersController.js";

export const usersRouter = Router();

usersRouter.get("/:uuid", getUserProfile);
