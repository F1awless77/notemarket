import { databaseClient } from "../database/database.js";

export const getUsers = async (req, res) => {
  try {
    const dbQuery = await databaseClient.query(
      "SELECT id, uuid, username, email, role, pfp, created_at FROM users_table ORDER BY created_at DESC",
    );
    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getUsers(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (Number(id) === req.user.id) {
      return res.status(400).send({ error_message: "Cannot delete yourself." });
    }

    await databaseClient.query("DELETE FROM comments_table WHERE user_id=$1", [id]);
    await databaseClient.query("DELETE FROM responds_table WHERE user_id=$1", [id]);
    await databaseClient.query("DELETE FROM threads_table WHERE user_id=$1", [id]);
    await databaseClient.query("DELETE FROM follows_table WHERE user_id=$1", [id]);
    await databaseClient.query("DELETE FROM users_table WHERE id=$1", [id]);

    return res.status(200).send({ message: "User deleted." });
  } catch (error) {
    console.log(`Error at deleteUser(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getCommunities = async (req, res) => {
  try {
    const dbQuery = await databaseClient.query(
      "SELECT * FROM communities_table ORDER BY id DESC",
    );
    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getCommunities(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteCommunity = async (req, res) => {
  try {
    const { uuid } = req.params;

    const community = await databaseClient.query(
      "SELECT id FROM communities_table WHERE uuid=$1",
      [uuid],
    );
    if (community.rows.length === 0) {
      return res.status(404).send({ error_message: "Community not found." });
    }

    const cid = community.rows[0].id;

    await databaseClient.query(
      `DELETE FROM comments_table WHERE respond_id IN (
        SELECT r.id FROM responds_table r
        JOIN threads_table t ON t.id = r.thread_id
        WHERE t.community_id=$1
      )`,
      [cid],
    );
    await databaseClient.query(
      "DELETE FROM responds_table WHERE thread_id IN (SELECT id FROM threads_table WHERE community_id=$1)",
      [cid],
    );
    await databaseClient.query("DELETE FROM threads_table WHERE community_id=$1", [cid]);
    await databaseClient.query("DELETE FROM follows_table WHERE community_id=$1", [cid]);
    await databaseClient.query("DELETE FROM communities_table WHERE id=$1", [cid]);

    return res.status(200).send({ message: "Community deleted." });
  } catch (error) {
    console.log(`Error at deleteCommunity(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getAllThreads = async (req, res) => {
  try {
    const dbQuery = await databaseClient.query(
      `SELECT t.*, u.username, u.uuid AS user_uuid, c.name AS community_name, c.uuid AS community_uuid
       FROM threads_table t
       JOIN users_table u ON u.id = t.user_id
       JOIN communities_table c ON c.id = t.community_id
       ORDER BY t.created_at DESC`,
    );
    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getAllThreads(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteThreadAdmin = async (req, res) => {
  try {
    const { uuid } = req.params;

    await databaseClient.query(
      `DELETE FROM comments_table WHERE respond_id IN (
        SELECT id FROM responds_table WHERE thread_id=(SELECT id FROM threads_table WHERE uuid=$1)
      )`,
      [uuid],
    );
    await databaseClient.query(
      "DELETE FROM responds_table WHERE thread_id=(SELECT id FROM threads_table WHERE uuid=$1)",
      [uuid],
    );
    await databaseClient.query("DELETE FROM threads_table WHERE uuid=$1", [uuid]);

    return res.status(200).send({ message: "Thread deleted." });
  } catch (error) {
    console.log(`Error at deleteThreadAdmin(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getAllResponds = async (req, res) => {
  try {
    const dbQuery = await databaseClient.query(
      `SELECT r.id, r.content, r.status, r.created_at, r.user_id, r.thread_id,
              u.username, u.uuid AS user_uuid,
              t.uuid AS thread_uuid, t.title AS thread_title
       FROM responds_table r
       JOIN users_table u ON u.id = r.user_id
       JOIN threads_table t ON t.id = r.thread_id
       ORDER BY r.created_at DESC`,
    );
    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getAllResponds(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteRespondAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    await databaseClient.query("DELETE FROM comments_table WHERE respond_id=$1", [id]);
    await databaseClient.query("DELETE FROM responds_table WHERE id=$1", [id]);

    return res.status(200).send({ message: "Respond deleted." });
  } catch (error) {
    console.log(`Error at deleteRespondAdmin(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getAllComments = async (req, res) => {
  try {
    const dbQuery = await databaseClient.query(
      `SELECT c.id, c.content, c.created_at, c.user_id, c.respond_id,
              u.username, u.uuid AS user_uuid
       FROM comments_table c
       JOIN users_table u ON u.id = c.user_id
       ORDER BY c.created_at DESC`,
    );
    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getAllComments(): ${error}`);
    return res.status(500).send(error);
  }
};

export const deleteCommentAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    await databaseClient.query("DELETE FROM comments_table WHERE id=$1", [id]);

    return res.status(200).send({ message: "Comment deleted." });
  } catch (error) {
    console.log(`Error at deleteCommentAdmin(): ${error}`);
    return res.status(500).send(error);
  }
};
