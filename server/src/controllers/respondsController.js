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
};

export const changeRespondStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    if (!id || !status) {
      return res.status(400).send({
        error_message: "ID and status must be provided.",
      });
    }

    if (!["neutral", "positive"].includes(status)) {
      return res.status(400).send({
        error_message: "Status must be 'neutral' or 'positive'.",
      });
    }

    const respond = await databaseClient.query(
      "SELECT * FROM responds_table WHERE id=$1",
      [id],
    );

    if (respond.rows.length === 0) {
      return res.status(404).send({
        error_message: "Respond not found.",
      });
    }

    if (respond.rows[0].user_id !== userId) {
      return res.status(403).send({
        error_message: "You do not have permission to modify this respond.",
      });
    }

    const dbQuery = await databaseClient.query(
      "UPDATE responds_table SET status=$1 WHERE id=$2 RETURNING *",
      [status, id],
    );

    return res.status(200).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at changeRespondStatus(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteRespond = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!id) {
      return res.status(400).send({
        error_message: "ID must be provided.",
      });
    }

    const respond = await databaseClient.query(
      "SELECT * FROM responds_table WHERE id=$1",
      [id],
    );

    if (respond.rows.length === 0) {
      return res.status(404).send({
        error_message: "Respond not found.",
      });
    }

    if (respond.rows[0].user_id !== userId) {
      return res.status(403).send({
        error_message: "You do not have permission to delete this respond.",
      });
    }

    await databaseClient.query(
      "DELETE FROM responds_table WHERE id=$1",
      [id],
    );

    return res.status(200).send({
      message: "Respond deleted successfully.",
    });
  } catch (error) {
    console.log(`Error at deleteRespond(): ${error}`);
    return res.status(500).send(error);
  }
};
