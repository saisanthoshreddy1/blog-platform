// ============================================
// Blog Posts Routes — CRUD Operations
// ============================================

const express = require("express");
const { query } = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ------------------------------------------
// GET /api/posts
// Fetch all blog posts (returns author username too)
// ------------------------------------------
router.get("/", async (req, res) => {
  try {
    const result = await query(
      `SELECT p.id, p.title, p.content, p.image_url, p.created_at, p.user_id,
              u.username AS author
       FROM posts p
       JOIN users u ON p.user_id = u.id
       ORDER BY p.created_at DESC`
    );

    res.json({ posts: result.rows, count: result.rows.length });
  } catch (err) {
    console.error("Get posts error:", err.message);
    res.status(500).json({ error: "Failed to fetch posts." });
  }
});

// ------------------------------------------
// GET /api/posts/:id
// Fetch single blog post by ID with author details
// ------------------------------------------
router.get("/:id", async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    const result = await query(
      `SELECT p.id, p.title, p.content, p.image_url, p.created_at, p.user_id,
              u.username AS author
       FROM posts p
       JOIN users u ON p.user_id = u.id
       WHERE p.id = $1`,
      [postId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found." });
    }

    res.json({ post: result.rows[0] });
  } catch (err) {
    console.error("Get post error:", err.message);
    res.status(500).json({ error: "Failed to fetch post." });
  }
});

// ------------------------------------------
// POST /api/posts
// Create a new blog post (Protected)
// ------------------------------------------
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, content, image_url } = req.body;
    const userId = req.user.id;

    if (!title || title.trim() === "") {
      return res.status(400).json({ error: "Post title is required." });
    }

    if (!content || content.trim() === "") {
      return res.status(400).json({ error: "Post content is required." });
    }

    const result = await query(
      `INSERT INTO posts (user_id, title, content, image_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, title.trim(), content.trim(), image_url || null]
    );

    res.status(201).json({
      message: "Blog post created successfully!",
      post: result.rows[0],
    });
  } catch (err) {
    console.error("Create post error:", err.message);
    res.status(500).json({ error: "Failed to create blog post." });
  }
});

// ------------------------------------------
// PUT /api/posts/:id
// Update an existing blog post (Protected - Owner only)
// ------------------------------------------
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    const { title, content, image_url } = req.body;

    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    // Check if post exists and who owns it
    const postResult = await query("SELECT * FROM posts WHERE id = $1", [postId]);
    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found." });
    }

    const post = postResult.rows[0];

    // Authorize owner
    if (post.user_id !== userId) {
      return res.status(403).json({ error: "You can only edit your own posts." });
    }

    const updatedTitle = title !== undefined ? title.trim() : post.title;
    const updatedContent = content !== undefined ? content.trim() : post.content;
    const updatedImageUrl = image_url !== undefined ? image_url : post.image_url;

    if (updatedTitle === "") {
      return res.status(400).json({ error: "Post title cannot be empty." });
    }
    if (updatedContent === "") {
      return res.status(400).json({ error: "Post content cannot be empty." });
    }

    const result = await query(
      `UPDATE posts
       SET title = $1, content = $2, image_url = $3
       WHERE id = $4
       RETURNING *`,
      [updatedTitle, updatedContent, updatedImageUrl, postId]
    );

    res.json({
      message: "Blog post updated successfully!",
      post: result.rows[0],
    });
  } catch (err) {
    console.error("Update post error:", err.message);
    res.status(500).json({ error: "Failed to update blog post." });
  }
});

// ------------------------------------------
// DELETE /api/posts/:id
// Delete a blog post (Protected - Owner only)
// ------------------------------------------
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const postId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    // Check if post exists
    const postResult = await query("SELECT * FROM posts WHERE id = $1", [postId]);
    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found." });
    }

    const post = postResult.rows[0];

    // Authorize owner
    if (post.user_id !== userId) {
      return res.status(403).json({ error: "You can only delete your own posts." });
    }

    // Delete post (comments will be cascading deleted automatically per schema.sql)
    await query("DELETE FROM posts WHERE id = $1", [postId]);

    res.json({
      message: "Blog post deleted successfully!",
      postId,
    });
  } catch (err) {
    console.error("Delete post error:", err.message);
    res.status(500).json({ error: "Failed to delete blog post." });
  }
});

module.exports = router;
