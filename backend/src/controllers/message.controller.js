import pool from "../config/db.js";
import { hasImageKitConfig, uploadChatMedia } from "../lib/imagekit.js";
import { upload } from "../middleware/upload.middleware.js";
import { io, getReceiverSocketId } from "../lib/socket.js";

export async function getUsersForSidebar(req, res) {
  try {
    const loggedInUserId = req.user.clerk_id;

    const everyoneButNotMe = await pool.query(
      `SELECT id, clerk_id, full_name, email, profile_pic
            FROM users
            WHERE clerk_id <> $1
            ORDER BY full_name ASC`,
      [loggedInUserId],
    );

    res.status(200).json(everyoneButNotMe.rows);
  } catch (error) {
    console.error("Error in getUserForSidebar:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function getConversationForSidebar(req, res) {
  try {
    const loggedInUserId = req.user.clerk_id;

    const conversations = await pool.query(
      `
            WITH conversation_partners AS (
                SELECT
                    CASE
                        WHEN sender_id = $1 THEN receiver_id
                        ELSE sender_id
                    END AS partner_id,
                    MAX(created_at) AS last_message_at
                FROM messages
                WHERE sender_id = $1 OR receiver_id = $1
                GROUP BY partner_id
            )

            SELECT
                u.id,
                u.email,
                u.full_name,
                u.profile_pic,
                cp.last_message_at
            FROM conversation_partners cp
            JOIN users u ON u.id = cp.partner_id
            ORDER BY cp.last_message_at DESC
            `,
      [loggedInUserId],
    );

    res.status(200).json(conversations.rows);
  } catch (error) {
    console.error("Error in getConversationForSidebar:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function getMessages(req, res) {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user.id;

    const messages = await pool.query(
      `SELECT *
       FROM messages
       WHERE
         (sender_id = $1 AND receiver_id = $2)
         OR
         (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [myId, userToChatId],
    );

    res.status(200).json(messages.rows);
  } catch (error) {
    console.error("Error in getMessages:", error.message);

    res.status(500).json({
      message: "Internal server error",
    });
  }
}

export async function sendMessage(req, res) {
  try {
    const { id: receiverId } = req.params;
    const senderId = req.user.id;

    const { text, image, video } = req.body;

    // Check whether at least one message content exists
    if (!text && !image && !video) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    // Insert message into PostgreSQL
    const result = await pool.query(
      `INSERT INTO messages
        (sender_id, receiver_id, text, image, video)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [senderId, receiverId, text || null, image || null, video || null],
    );

    const newMessage = result.rows[0];

    const receiverSocketId = getReceiverSocketId(receiverId);
    // Only send the message in real time if user is online
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error in sendMessage:", error.message);

    res.status(500).json({
      message: "Internal server error",
    });
  }
}