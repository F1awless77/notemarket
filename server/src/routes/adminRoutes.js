import { Router } from "express";
import jwt from "jsonwebtoken";
import { databaseClient } from "../database/database.js";
import {
  getUsers,
  deleteUser,
  getCommunities,
  deleteCommunity,
  getAllThreads,
  deleteThreadAdmin,
  getAllResponds,
  deleteRespondAdmin,
  getAllComments,
  deleteCommentAdmin,
} from "../controllers/adminController.js";

export const adminRouter = Router();

async function checkAdmin(req, res, next) {
  try {
    const { token } = req.cookies;
    if (!token) {
      return res.status(401).send({ error_message: "Unauthorized." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await databaseClient.query(
      "SELECT role FROM users_table WHERE id=$1",
      [decoded.id],
    );

    if (user.rows.length === 0 || user.rows[0].role !== "Admin") {
      return res.status(403).send({ error_message: "Forbidden." });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.log(`Error at checkAdmin: ${error}`);
    return res.status(500).send(error);
  }
}

adminRouter.use(checkAdmin);

adminRouter.get("/users", getUsers);
adminRouter.delete("/users/:id", deleteUser);
adminRouter.get("/communities", getCommunities);
adminRouter.delete("/communities/:uuid", deleteCommunity);
adminRouter.get("/threads", getAllThreads);
adminRouter.delete("/threads/:uuid", deleteThreadAdmin);
adminRouter.get("/responds", getAllResponds);
adminRouter.delete("/responds/:id", deleteRespondAdmin);
adminRouter.get("/comments", getAllComments);
adminRouter.delete("/comments/:id", deleteCommentAdmin);
