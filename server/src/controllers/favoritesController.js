import { databaseClient } from "../database/database.js";

function extractFirstImage(html) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/);
  return match ? match[1] : null;
}

export const saveThread = async (req, res) => {
  try {
    const { thread_uuid } = req.body;
    const userId = req.user.id;

    if (!thread_uuid) {
      return res.status(400).send({
        error_message: "Thread UUID must be provided.",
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

    const existing = await databaseClient.query(
      "SELECT id FROM favorites_table WHERE user_id=$1 AND thread_id=$2",
      [userId, thread.rows[0].id],
    );

    if (existing.rows.length > 0) {
      return res.status(409).send({
        error_message: "Thread already saved.",
      });
    }

    await databaseClient.query(
      "INSERT INTO favorites_table (user_id, thread_id) VALUES ($1, $2)",
      [userId, thread.rows[0].id],
    );

    return res.status(201).send({
      message: "Thread saved successfully.",
    });
  } catch (error) {
    console.log(`Error at saveThread(): ${error}`);
    return res.status(500).send(error);
  }
};

export const unsaveThread = async (req, res) => {
  try {
    const { thread_uuid } = req.params;
    const userId = req.user.id;

    const thread = await databaseClient.query(
      "SELECT id FROM threads_table WHERE uuid=$1",
      [thread_uuid],
    );

    if (thread.rows.length === 0) {
      return res.status(404).send({
        error_message: "Thread not found.",
      });
    }

    await databaseClient.query(
      "DELETE FROM favorites_table WHERE user_id=$1 AND thread_id=$2",
      [userId, thread.rows[0].id],
    );

    return res.status(200).send({
      message: "Thread unsaved successfully.",
    });
  } catch (error) {
    console.log(`Error at unsaveThread(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getSavedThreads = async (req, res) => {
  try {
    const userId = req.user.id;

    const dbQuery = await databaseClient.query(
      `SELECT t.*, u.username, u.uuid AS user_uuid, c.uuid AS community_uuid, c.name AS community_name
       FROM threads_table t
       JOIN favorites_table f ON f.thread_id = t.id
       JOIN users_table u ON u.id = t.user_id
       JOIN communities_table c ON c.id = t.community_id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [userId],
    );

    const rows = dbQuery.rows.map((r) => ({
      ...r,
      image: extractFirstImage(r.content),
    }));

    return res.status(200).send(rows);
  } catch (error) {
    console.log(`Error at getSavedThreads(): ${error}`);
    return res.status(500).send(error);
  }
};

export const isThreadSaved = async (req, res) => {
  try {
    const { thread_uuid } = req.params;
    const userId = req.user.id;

    const thread = await databaseClient.query(
      "SELECT id FROM threads_table WHERE uuid=$1",
      [thread_uuid],
    );

    if (thread.rows.length === 0) {
      return res.status(404).send({
        error_message: "Thread not found.",
      });
    }

    const existing = await databaseClient.query(
      "SELECT id FROM favorites_table WHERE user_id=$1 AND thread_id=$2",
      [userId, thread.rows[0].id],
    );

    return res.status(200).send({ saved: existing.rows.length > 0 });
  } catch (error) {
    console.log(`Error at isThreadSaved(): ${error}`);
    return res.status(500).send(error);
  }
};
