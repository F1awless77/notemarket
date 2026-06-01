import { databaseClient } from "../database/database.js";

export const createComment = async (req, res) => {
  try {
    const { content, respond_id } = req.body;
    const userId = req.user.id;

    if (!content || !respond_id) {
      return res.status(400).send({
        error_message: "All fields must be provided.",
      });
    }

    const respondCheck = await databaseClient.query(
      "SELECT id FROM responds_table WHERE id=$1",
      [respond_id],
    );

    if (respondCheck.rows.length === 0) {
      return res.status(404).send({
        error_message: "Respond not found.",
      });
    }

    const maxId = await databaseClient.query(
      "SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM comments_table",
    );

    const dbQuery = await databaseClient.query(
      "INSERT INTO comments_table (id, content, user_id, respond_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [maxId.rows[0].next_id, content, userId, respond_id],
    );

    return res.status(201).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at createComment(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getCommentsByThread = async (req, res) => {
  try {
    const { thread_uuid } = req.params;

    if (!thread_uuid) {
      return res.status(400).send({
        error_message: "Thread UUID must be provided.",
      });
    }

    const dbQuery = await databaseClient.query(
      `SELECT c.*, u.username, u.uuid AS user_uuid FROM comments_table c
       JOIN responds_table r ON r.id = c.respond_id
       JOIN threads_table t ON t.id = r.thread_id
       JOIN users_table u ON u.id = c.user_id
       WHERE t.uuid = $1
       ORDER BY c.created_at ASC`,
      [thread_uuid],
    );

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getCommentsByThread(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!id) {
      return res.status(400).send({
        error_message: "ID must be provided.",
      });
    }

    const comment = await databaseClient.query(
      "SELECT * FROM comments_table WHERE id=$1",
      [id],
    );

    if (comment.rows.length === 0) {
      return res.status(404).send({
        error_message: "Comment not found.",
      });
    }

    if (comment.rows[0].user_id !== userId) {
      return res.status(403).send({
        error_message: "You do not have permission to delete this comment.",
      });
    }

    await databaseClient.query(
      "DELETE FROM comments_table WHERE id=$1",
      [id],
    );

    return res.status(200).send({
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    console.log(`Error at deleteComment(): ${error}`);
    return res.status(500).send(error);
  }
};
