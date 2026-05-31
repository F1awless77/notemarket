import { Router } from "express";
import { createRespond, changeRespondStatus, deleteRespond } from "../controllers/respondsController";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware";

export const respondsRouter = Router();

respondsRouter.post("/create", checkAuthMiddleware, createRespond);
respondsRouter.patch("/status/:id", checkAuthMiddleware, changeRespondStatus);
respondsRouter.delete("/delete/:id", checkAuthMiddleware, deleteRespond);
