import { databaseClient } from "../database/database.js";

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
