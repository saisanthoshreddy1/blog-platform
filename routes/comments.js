// ============================================
// Comments Routes — Manage comments on blog posts
// ============================================

const express = require("express");
const { query } = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ------------------------------------------
// GET /api/posts/:id/comments
// Fetch all comments for a specific blog post
// Includes commenter username
// ------------------------------------------
router.get("/posts/:id/comments", async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    // Verify post exists first
    const postCheck = await query("SELECT id FROM posts WHERE id = $1", [postId]);
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found." });
    }

    const result = await query(
      `SELECT c.id, c.comment, c.created_at, c.user_id, c.post_id,
              u.username AS commenter
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [postId]
    );

    res.json({ comments: result.rows, count: result.rows.length });
  } catch (err) {
    console.error("Get comments error:", err.message);
    res.status(500).json({ error: "Failed to fetch comments." });
  }
});

// ------------------------------------------
// POST /api/posts/:id/comments
// Add a comment to a specific blog post (Protected)
// ------------------------------------------
router.post("/posts/:id/comments", authMiddleware, async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    const { comment } = req.body;

    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    if (!comment || comment.trim() === "") {
      return res.status(400).json({ error: "Comment content is required." });
    }

    // Verify post exists
    const postCheck = await query("SELECT id FROM posts WHERE id = $1", [postId]);
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found." });
    }

    const result = await query(
      `INSERT INTO comments (post_id, user_id, comment)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [postId, userId, comment.trim()]
    );

    const newComment = result.rows[0];

    // Fetch comment with username to return immediately
    const detailResult = await query(
      `SELECT c.*, u.username AS commenter
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`,
      [newComment.id]
    );

    res.status(201).json({
      message: "Comment added successfully!",
      comment: detailResult.rows[0],
    });
  } catch (err) {
    console.error("Add comment error:", err.message);
    res.status(500).json({ error: "Failed to add comment." });
  }
});

// ------------------------------------------
// DELETE /api/comments/:id
// Delete a comment (Protected - Owner only)
// ------------------------------------------
router.delete("/comments/:id", authMiddleware, async (req, res) => {
  try {
    const commentId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    if (isNaN(commentId)) {
      return res.status(400).json({ error: "Invalid comment ID." });
    }

    // Check if comment exists
    const commentResult = await query("SELECT * FROM comments WHERE id = $1", [commentId]);
    if (commentResult.rows.length === 0) {
      return res.status(404).json({ error: "Comment not found." });
    }

    const comment = commentResult.rows[0];

    // Authorize owner
    if (comment.user_id !== userId) {
      return res.status(403).json({ error: "You can only delete your own comments." });
    }

    // Delete comment
    await query("DELETE FROM comments WHERE id = $1", [commentId]);

    res.json({
      message: "Comment deleted successfully!",
      commentId,
    });
  } catch (err) {
    console.error("Delete comment error:", err.message);
    res.status(500).json({ error: "Failed to delete comment." });
  }
});

module.exports = router;
