import {
  databaseClient
} from "../database/database.js";

export const createThread = async (req, res) => {
  try {
    const { title, content, community_id } = req.body;
    const { user } = req.user;

    if (!title || !content || community_id) {
      return res.status(400).send("All fields must be provided.");
    }

    const dbQuery = await databaseClient.query(
      "INSERT INTO threads (title, content, user_id, community_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, content, user.id, community_id]
    );

    return res.status(201).send(dbQuery.rows[0]);
  } catch (error) {
    console.log(`Error at createThread(): ${error}`);
    return res.status(500).send(error);
  }
}

export const getThreadsByCommunityUUID = async (req, res) => {
  try {
    const { uuid } = req.params;

    if (!uuid) {
      return res.status(400).send({
        error_message: "All fields must be provided.",
      });
    }

    const dbQuery = databaseClient.query(
      "SELECT * FROM threads_table WHERE uuid=$1",
      [uuid]
    );

    if (!dbQuery.rows) {
      return res.status(404).send({
        error_message: "Community not found"
      });
    }

    return res.status(200).send(dbQuery.rows);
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

    if (thread.rows[0].user_id !== userId) {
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
