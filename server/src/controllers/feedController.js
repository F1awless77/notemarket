import { databaseClient } from "../database/database.js";

export const getFeed = async (req, res) => {
  try {
    const userId = req.user.id;

    const dbQuery = await databaseClient.query(
      `SELECT t.*, u.username, u.uuid AS user_uuid, c.name AS community_name, c.uuid AS community_uuid
       FROM threads_table t
       JOIN follows_table f ON f.community_id = t.community_id AND f.user_id = $1
       JOIN users_table u ON u.id = t.user_id
       JOIN communities_table c ON c.id = t.community_id
       ORDER BY RANDOM()`,
      [userId],
    );

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getFeed(): ${error}`);
    return res.status(500).send(error);
  }
};
