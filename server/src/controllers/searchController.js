import { databaseClient } from "../database/database.js";

function extractFirstImage(html) {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/);
  return match ? match[1] : null;
}

export const searchCommunities = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).send({
        error_message: "Query parameter 'q' is required.",
      });
    }

    const dbQuery = await databaseClient.query(
      "SELECT * FROM communities_table WHERE name ILIKE $1 OR description ILIKE $1",
      [`%${q}%`],
    );

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at searchCommunities(): ${error}`);
    return res.status(500).send(error);
  }
};

export const searchThreads = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).send({
        error_message: "Query parameter 'q' is required.",
      });
    }

    const dbQuery = await databaseClient.query(
      `SELECT t.*, u.username, u.uuid AS user_uuid, c.name AS community_name, c.uuid AS community_uuid
       FROM threads_table t
       JOIN users_table u ON u.id = t.user_id
       JOIN communities_table c ON c.id = t.community_id
       WHERE t.title ILIKE $1 OR t.content ILIKE $1
       ORDER BY t.created_at DESC`,
      [`%${q}%`],
    );

    const rows = dbQuery.rows.map((r) => ({
      ...r,
      image: extractFirstImage(r.content),
    }));

    return res.status(200).send(rows);
  } catch (error) {
    console.log(`Error at searchThreads(): ${error}`);
    return res.status(500).send(error);
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).send({
        error_message: "Query parameter 'q' is required.",
      });
    }

    const dbQuery = await databaseClient.query(
      "SELECT id, uuid, username, role, pfp, created_at FROM users_table WHERE username ILIKE $1",
      [`%${q}%`],
    );

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at searchUsers(): ${error}`);
    return res.status(500).send(error);
  }
};
