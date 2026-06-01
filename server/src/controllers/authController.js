import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import { databaseClient } from "../database/database.js";

const JWT_SECRET = process.env.JWT_SECRET;
const sevenDays = 7 * 24 * 60 * 60 * 1000;

/*
    Handles new user registration.
    Validates input, checks for existing emails, hashes the password,
    saves the user to the database, and issues a JWT via an HTTP-only cookie.
*/
export const fnRegister = async (req, res) => {
  try {
    const { email, username, password, confirmed_password } = req.body;

    if (!email || !username || !password || !confirmed_password) {
      return res.status(400).send({
        error_message: "All fields must be provided",
      });
    }

    const checkIfUserExists = await databaseClient.query(
      "SELECT * FROM users_table WHERE email=$1",
      [email],
    );

    if (checkIfUserExists.rows.length > 0) {
      return res.status(400).send({
        error_message: "This email is already in use",
      });
    }

    if (password !== confirmed_password) {
      return res.status(400).send({
        error_message: "password and confirmed_password are not matching",
      });
    }

    const genSalt = await bcryptjs.genSalt();
    const hashedPassword = await bcryptjs.hash(password, genSalt);

    const newUser = await databaseClient.query(
      "INSERT INTO users_table (email, username, password_crypted, role) VALUES ($1, $2, $3, 'user') RETURNING id, email, username, uuid, created_at",
      [email, username, hashedPassword],
    );

    const payload = newUser.rows[0];
    const token = jwt.sign(payload, JWT_SECRET);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" ? true : false,
      maxAge: sevenDays,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    });

    return res.status(200).send({
      message: "User created succesfully",
      user_id: payload.id,
    });
  } catch (error) {
    console.log(`Error at fnRegister(): ${error}`);
    return res.status(500).send({
      error,
    });
  }
};

/*
    Handles user authentication.
    Verifies the email exists, compares the provided password with the
    stored hash using bcrypt, and issues a JWT cookie upon successful login.
*/
export const fnLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({
        error_message: "All fields must be provided",
      });
    }

    const checkIfUserExists = await databaseClient.query(
      "SELECT * FROM users_table WHERE email=$1",
      [email],
    );

    if (checkIfUserExists.rows.length <= 0) {
      return res.status(401).send({
        error_message: "Incorrect credentials",
      });
    }

    const checkUserPassword = await bcryptjs.compare(
      password,
      checkIfUserExists.rows[0].password_crypted,
    );

    if (!checkUserPassword) {
      return res.status(401).send({
        error_message: "Incorrect credentials",
      });
    }

    const payload = { id: checkIfUserExists.rows[0].id, email: checkIfUserExists.rows[0].email, username: checkIfUserExists.rows[0].username, uuid: checkIfUserExists.rows[0].uuid, created_at: checkIfUserExists.rows[0].created_at };
    const token = jwt.sign(payload, JWT_SECRET);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" ? true : false,
      maxAge: sevenDays,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    });

    return res.status(200).send({
      message: "Logged in succesfully",
      user_id: payload.id,
    });
  } catch (error) {
    console.log(`Error at fnLogin(): ${error}`);
    return res.status(500).send({
      error,
    });
  }
};

/*
    Clears the user's authentication session.
    It overwrites the existing JWT cookie with an empty string and
    sets the expiration to 0 to ensure the browser
    deletes it, effectively logging the user out.
*/
export const fnGetMe = async (req, res) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res.status(401).send({
        error_message: "Not authenticated.",
      });
    }

    const verify = jwt.verify(token, JWT_SECRET);

    const user = await databaseClient.query(
      "SELECT id, email, username, role, pfp, uuid FROM users_table WHERE id=$1",
      [verify.id],
    );

    if (user.rows.length === 0) {
      return res.status(401).send({
        error_message: "User not found.",
      });
    }

    return res.status(200).send(user.rows[0]);
  } catch (error) {
    return res.status(401).send({
      error_message: "Invalid token.",
    });
  }
};

export const fnLogout = async (req, res) => {
  return res
    .cookie("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" ? true : false,
      maxAge: 0,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    })
    .status(200)
    .send({
      message: "Logged out succesfully",
    });
};
