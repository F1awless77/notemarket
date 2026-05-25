import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

export const checkAuthMiddleware = async (req, res, next) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res.status(401).send({
        error_message: "Unauthorized.",
      });
    }

    const verify = jwt.verify(token, JWT_SECRET);

    req.user = verify;

    next();
  } catch (error) {
    console.log(`Error at checkAuthMiddleware(): ${error}`);
    res.status(500).send(error);
  }
};
