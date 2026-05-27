import { databaseClient } from "../database/database";

export const createRespond = async (req, res) => {
  try {
    const { content, thread_id } = req.body;
    const { user } = req.user;

    if (!content || !thread_id || !user) {
      return res.status(400).send({
        error_message: "All fields must be provided.",
      });
    }

    const dbQuery = databaseClient.query(
      "INSERT INTO responds_table (content, status, user_id, thread_id) VALUES ($1, 'neutral', $2, $3)",
      [content, user.id, thread_id]
    );

    return res.status(201).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at createRespond(): ${error}`);
    return res.status(500).send(error);
  }
}
