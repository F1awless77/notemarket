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
