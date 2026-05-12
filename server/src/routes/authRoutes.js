import { Router } from "express";
import { fnRegister, fnLogin } from "../controllers/authController.js";

export const authRouter = Router();

authRouter.post("/register", fnRegister);
authRouter.post("/login", fnLogin);
