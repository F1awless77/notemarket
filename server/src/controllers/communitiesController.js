import { db } from "../database/db.js";

/* 
    Handles new community creation. 
    Validates input, inserts the community name and description 
    into the database, and returns the newly created community data.
*/
export const createCommunity = async (req, res) => {
  try {
    const { community_name, community_description } = req.body;

    if (!community_name || !community_description) {
      return res.status(400).send({
        error_message: "All fields must be provided",
      });
    }

    const dbQuery = await db.query(
      "INSERT INTO communities_table (name, description) VALUES ($1, $2) RETURNING id, name, description, picture, uuid",
      [community_name, community_description],
    );

    return res.status(200).send(
      {
        message: "Successfully created a community.",
      },
      dbQuery.rows,
    );
  } catch (error) {
    console.log(`Error at createCommunity(): ${error}`);
    res.status(500).send(error);
  }
};
