import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import { db } from "../database/db.js";

export const fnRegister = async (req, res) => {
  try {
    return res.status(200).send();
  } catch (error) {
    console.log(`Error at fnRegister(): ${error}`);
    return res.status(500).send({
      error,
    });
  }
};

export const fnLogin = async (req, res) => {
  try {
    return res.status(200).send();
  } catch (error) {
    console.log(`Error at fnLogin(): ${error}`);
    return res.status(500).send({
      error,
    });
  }
};
