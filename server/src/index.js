import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cookieParser from "cookie-parser";
import cors from "cors";
import { authRouter } from "./routes/authRoutes.js";
import { communitiesRouter } from "./routes/communityRoutes.js";
import { threadsRouter } from "./routes/threadsRoutes.js";
import { respondsRouter } from "./routes/respondsRoutes.js";
import { commentsRouter } from "./routes/commentsRoutes.js";
import { followsRouter } from "./routes/followsRoutes.js";
import { favoritesRouter } from "./routes/favoritesRoutes.js";
import { feedRouter } from "./routes/feedRoutes.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { usersRouter } from "./routes/usersRoutes.js";

const app = express();
const PORT = process.env.PORT || 8080;

const allowedOrigins = [`${process.env.CLIENT_BASE_URL}`];

const originConfig =
  process.env.NODE_ENV === "production"
    ? allowedOrigins
    : (origin, callback) => callback(null, true);

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: originConfig,
    credentials: true,
  }),
);

app.use("/api/auth", authRouter);
app.use("/api/comminities", communitiesRouter);
app.use("/api/threads", threadsRouter);
app.use("/api/responds", respondsRouter);
app.use("/api/comments", commentsRouter);
app.use("/api/follows", followsRouter);
app.use("/api/feed", feedRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/admin", adminRouter);
app.use("/api/users", usersRouter);

app.listen(PORT, () => {
  console.log(`Server successfully running at port: ${PORT}`);
});
