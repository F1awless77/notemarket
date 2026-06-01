import { Router } from "express";
import { createComment, getCommentsByThread, deleteComment } from "../controllers/commentsController.js";
import { checkAuthMiddleware } from "../middleware/checkAuthMiddleware.js";

export const commentsRouter = Router();

commentsRouter.post("/create", checkAuthMiddleware, createComment);
commentsRouter.get("/thread/:thread_uuid", getCommentsByThread);
commentsRouter.delete("/delete/:id", checkAuthMiddleware, deleteComment);
