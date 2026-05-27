import { Router } from "express";
import { createRespond } from "../controllers/respondsController";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware";

export const respondsRouter = Router();

respondsRouter.post("/create", checkAuthMiddleware, createRespond);
