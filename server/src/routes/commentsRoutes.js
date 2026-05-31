import { Router } from "express";
import { createComment, deleteComment } from "../controllers/commentsController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const commentsRouter = Router();

commentsRouter.post("/create", checkAuthMiddleware, createComment);
commentsRouter.delete("/delete/:id", checkAuthMiddleware, deleteComment);
