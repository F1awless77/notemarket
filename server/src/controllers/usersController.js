import { databaseClient } from "../database/database.js";

export const getUserProfile = async (req, res) => {
  try {
    const { uuid } = req.params;

    if (!uuid) {
      return res.status(400).send({
        error_message: "User ID must be provided.",
      });
    }

    const user = await databaseClient.query(
      "SELECT id, username, email, role, pfp, created_at FROM users_table WHERE uuid=$1",
      [uuid],
    );

    if (user.rows.length === 0) {
      return res.status(404).send({
        error_message: "User not found.",
      });
    }

    return res.status(200).send(user.rows[0]);
  } catch (error) {
    console.log(`Error at getUserProfile(): ${error}`);
    return res.status(500).send(error);
  }
};
