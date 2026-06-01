import { databaseClient } from "../database/database.js";

export const followCommunity = async (req, res) => {
  try {
    const { community_uuid } = req.body;
    const userId = req.user.id;

    if (!community_uuid) {
      return res.status(400).send({
        error_message: "Community UUID must be provided.",
      });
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

    const existing = await databaseClient.query(
      "SELECT id FROM follows_table WHERE user_id=$1 AND community_id=$2",
      [userId, community.rows[0].id],
    );

    if (existing.rows.length > 0) {
      return res.status(409).send({
        error_message: "Already following this community.",
      });
    }

    await databaseClient.query(
      "INSERT INTO follows_table (user_id, community_id) VALUES ($1, $2)",
      [userId, community.rows[0].id],
    );

    return res.status(201).send({
      message: "Community followed successfully.",
    });
  } catch (error) {
    console.log(`Error at followCommunity(): ${error}`);
    return res.status(500).send(error);
  }
};

export const unfollowCommunity = async (req, res) => {
  try {
    const { community_uuid } = req.params;
    const userId = req.user.id;

    const community = await databaseClient.query(
      "SELECT id FROM communities_table WHERE uuid=$1",
      [community_uuid],
    );

    if (community.rows.length === 0) {
      return res.status(404).send({
        error_message: "Community not found.",
      });
    }

    await databaseClient.query(
      "DELETE FROM follows_table WHERE user_id=$1 AND community_id=$2",
      [userId, community.rows[0].id],
    );

    return res.status(200).send({
      message: "Community unfollowed successfully.",
    });
  } catch (error) {
    console.log(`Error at unfollowCommunity(): ${error}`);
    return res.status(500).send(error);
  }
};

export const getFollowedCommunities = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).send({
        error_message: "User ID must be provided.",
      });
    }

    const dbQuery = await databaseClient.query(
      `SELECT c.* FROM communities_table c
       JOIN follows_table f ON f.community_id = c.id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [user_id],
    );

    return res.status(200).send(dbQuery.rows);
  } catch (error) {
    console.log(`Error at getFollowedCommunities(): ${error}`);
    return res.status(500).send(error);
  }
};

export const isFollowing = async (req, res) => {
  try {
    const { community_uuid } = req.params;
    const userId = req.user.id;

    const community = await databaseClient.query(
      "SELECT id FROM communities_table WHERE uuid=$1",
      [community_uuid],
    );

    if (community.rows.length === 0) {
      return res.status(404).send({
        error_message: "Community not found.",
      });
    }

    const existing = await databaseClient.query(
      "SELECT id FROM follows_table WHERE user_id=$1 AND community_id=$2",
      [userId, community.rows[0].id],
    );

    return res.status(200).send({ following: existing.rows.length > 0 });
  } catch (error) {
    console.log(`Error at isFollowing(): ${error}`);
    return res.status(500).send(error);
  }
};
