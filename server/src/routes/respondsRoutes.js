import { Router } from "express";
import { createRespond, getRespondsByThread, changeRespondStatus, deleteRespond } from "../controllers/respondsController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const respondsRouter = Router();

respondsRouter.post("/create", checkAuthMiddleware, createRespond);
respondsRouter.get("/thread/:thread_uuid", getRespondsByThread);
respondsRouter.patch("/status/:id", checkAuthMiddleware, changeRespondStatus);
respondsRouter.delete("/delete/:id", checkAuthMiddleware, deleteRespond);
