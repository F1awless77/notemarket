import {
  databaseClient
} from "../database/database.js";

export const createThread = async (req, res) => {
  try {
    const { title, content, community_uuid } = req.body;
    const userId = req.user.id;

    if (!title || !content || !community_uuid) {
      return res.status(400).send("All fields must be provided.");
    }

    const community = await databaseClient.query(
      "SELECT id FROM communities_table WHERE uuid=$1",
      [community_uuid],
    );

    if (community.rows.length === 0) {
      return res.status(404).send({
        error_message: "Community not found.",
      });
    }

    const dbQuery = await databaseClient.query(
      "INSERT INTO threads_table (title, content, user_id, community_id, status) VALUES ($1, $2, $3, $4, 'open') RETURNING *",
      [title, content, userId, community.rows[0].id],
    );

    return res.status(201).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at createThread(): ${error}`);
    return res.status(500).send(error);
  }
}

export const getThread = async (req, res) => {
  try {
    const { uuid } = req.params;

    if (!uuid) {
      return res.status(400).send({
        error_message: "UUID must be provided.",
      });
    }

    const dbQuery = await databaseClient.query(
      `SELECT t.*, u.username, u.uuid AS user_uuid, c.uuid AS community_uuid FROM threads_table t
       JOIN users_table u ON u.id = t.user_id
       JOIN communities_table c ON c.id = t.community_id
       WHERE t.uuid = $1`,
      [uuid],
    );

    if (dbQuery.rows.length === 0) {
      return res.status(404).send({
        error_message: "Thread not found.",
      });
    }

    return res.status(200).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at getThread(): ${error}`);
    return res.status(500).send(error);
  }
};

function extractFirstImage(html) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/);
  return match ? match[1] : null;
}

export const getThreadsByCommunityUUID = async (req, res) => {
  try {
    const { uuid } = req.params;

    if (!uuid) {
      return res.status(400).send({
        error_message: "All fields must be provided.",
      });
    }

    const dbQuery = await databaseClient.query(
      `SELECT t.*, u.username, u.uuid AS user_uuid, c.uuid AS community_uuid FROM threads_table t
       JOIN communities_table c ON c.id = t.community_id
       JOIN users_table u ON u.id = t.user_id
       WHERE c.uuid = $1
       ORDER BY t.created_at DESC`,
      [uuid],
    );

    const rows = dbQuery.rows.map((r) => ({
      ...r,
      image: extractFirstImage(r.content),
    }));

    return res.status(200).send(rows);
  } catch (error) {
    console.log(`Error at getThreadsByCommunityID(): ${error}`);
    return res.status(500).send(error);
  }
}

export const changeThreadStatus = async (req, res) => {
  try {
    const { uuid } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    if (!uuid || !status) {
      return res.status(400).send({
        error_message: "UUID and status must be provided.",
      });
    }

    if (!["open", "closed"].includes(status)) {
      return res.status(400).send({
        error_message: "Status must be 'open' or 'closed'.",
      });
    }

    const thread = await databaseClient.query(
      "SELECT * FROM threads_table WHERE uuid=$1",
      [uuid],
    );

    if (thread.rows.length === 0) {
      return res.status(404).send({
        error_message: "Thread not found.",
      });
    }

    const userRole = await databaseClient.query(
      "SELECT role FROM users_table WHERE id=$1",
      [userId],
    );

    if (userRole.rows.length === 0) {
      return res.status(404).send({
        error_message: "User not found.",
      });
    }

    const role = userRole.rows[0].role;
    const isOwner = thread.rows[0].user_id === userId;
    const isModOrAdmin = role === "moderator" || role === "Admin";

    if (!isOwner && !isModOrAdmin) {
      return res.status(403).send({
        error_message: "You do not have permission to modify this thread.",
      });
    }

    const dbQuery = await databaseClient.query(
      "UPDATE threads_table SET status=$1 WHERE uuid=$2 RETURNING *",
      [status, uuid],
    );

    return res.status(200).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at changeThreadStatus(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteThread = async (req, res) => {
  try {
    const { uuid } = req.params;
    const userId = req.user.id;

    if (!uuid) {
      return res.status(400).send({
        error_message: "UUID must be provided.",
      });
    }

    const thread = await databaseClient.query(
      "SELECT * FROM threads_table WHERE uuid=$1",
      [uuid],
    );

    if (thread.rows.length === 0) {
      return res.status(404).send({
        error_message: "Thread not found.",
      });
    }

    if (thread.rows[0].user_id !== userId) {
      return res.status(403).send({
        error_message: "You do not have permission to delete this thread.",
      });
    }

    await databaseClient.query(
      "DELETE FROM threads_table WHERE uuid=$1",
      [uuid],
    );

    return res.status(200).send({
      message: "Thread deleted successfully.",
    });
  } catch (error) {
    console.log(`Error at deleteThread(): ${error}`);
    return res.status(500).send(error);
  }
};
