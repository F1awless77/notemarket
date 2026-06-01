import { databaseClient } from "../database/database.js";

export const createRespond = async (req, res) => {
  try {
    const { content, thread_uuid } = req.body;
    const userId = req.user.id;

    if (!content || !thread_uuid) {
      return res.status(400).send({
        error_message: "All fields must be provided.",
      });
    }

    const thread = await databaseClient.query(
      "SELECT id FROM threads_table WHERE uuid=$1",
      [thread_uuid],
    );

    if (thread.rows.length === 0) {
      return res.status(404).send({
        error_message: "Thread not found.",
      });
    }

    const dbQuery = await databaseClient.query(
      "INSERT INTO responds_table (content, status, user_id, thread_id) VALUES ($1, 'neutral', $2, $3) RETURNING *",
      [content, userId, thread.rows[0].id],
    );

    return res.status(201).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at createRespond(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getRespondsByThread = async (req, res) => {
  try {
    const { thread_uuid } = req.params;

    if (!thread_uuid) {
      return res.status(400).send({
        error_message: "Thread UUID must be provided.",
      });
    }

    const dbQuery = await databaseClient.query(
      `SELECT r.*, u.username, u.uuid AS user_uuid FROM responds_table r
       JOIN threads_table t ON t.id = r.thread_id
       JOIN users_table u ON u.id = r.user_id
       WHERE t.uuid = $1
       ORDER BY r.created_at ASC`,
      [thread_uuid],
    );

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getRespondsByThread(): ${error}`);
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
      `SELECT r.*, t.user_id AS thread_owner_id FROM responds_table r
       JOIN threads_table t ON t.id = r.thread_id
       WHERE r.id=$1`,
      [id],
    );

    if (respond.rows.length === 0) {
      return res.status(404).send({
        error_message: "Respond not found.",
      });
    }

    const { thread_owner_id } = respond.rows[0];

    const isOwner = respond.rows[0].user_id === userId;
    const isThreadOwner = thread_owner_id === userId;

    if (!isOwner && !isThreadOwner) {
      return res.status(403).send({
        error_message: "You do not have permission to modify this respond.",
      });
    }

    if (isOwner && status === "positive" && !isThreadOwner) {
      return res.status(403).send({
        error_message: "Only the thread owner can approve a respond.",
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
