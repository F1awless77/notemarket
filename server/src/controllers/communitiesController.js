import { databaseClient } from "../database/database.js";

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

    const dbQuery = await databaseClient.query(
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
    return res.status(500).send(error);
  }
};

export const getCommunityInfo = async (req, res) => {
  try {
    const { uuid } = req.params;

    if (!uuid) {
      return res.status(400).send({
        error_message: "UUID must be provided.",
      });
    }

    const dbQuery = await databaseClient.query(
      "SELECT * FROM communities_table WHERE uuid=$1",
      [uuid],
    );

    if (!dbQuery.rows) {
      return res.status(404).send({
        error_message: "Community not found.",
      });
    }

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getCommunityInfo(): ${error}`);
    return res.status(500).send(error);
  }
};
