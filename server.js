const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Note = require("./models/Note");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Async error handler
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Notes API connected with MongoDB!"
  });
});

// GET all notes
app.get("/api/notes", asyncHandler(async (req, res) => {
  const notes = await Note.find().sort({ createdAt: -1 });

  res.status(200).json(notes);
}));

// GET note by ID
app.get("/api/notes/:id", asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      message: "Invalid note ID"
    });
  }

  const note = await Note.findById(id);

  if (!note) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  res.status(200).json(note);
}));

// POST create a new note
app.post("/api/notes", asyncHandler(async (req, res) => {
  const { title, content, tags } = req.body;

  if (
    typeof title !== "string" ||
    typeof content !== "string" ||
    !title.trim() ||
    !content.trim()
  ) {
    return res.status(400).json({
      message: "Title and content are required."
    });
  }

  const note = await Note.create({
    title,
    content,
    tags: tags === undefined ? [] : tags
  });

  res.status(201).json({
    message: "Note created successfully!",
    note
  });
}));

// PUT update a note
app.put("/api/notes/:id", asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, content, tags } = req.body;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      message: "Invalid note ID"
    });
  }

  if (
    typeof title !== "string" ||
    typeof content !== "string" ||
    !title.trim() ||
    !content.trim()
  ) {
    return res.status(400).json({
      message: "Title and content are required."
    });
  }

  const updateData = { title, content };

  if (tags !== undefined) {
    updateData.tags = tags;
  }

  const note = await Note.findByIdAndUpdate(
    id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  if (!note) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  res.status(200).json({
    message: "Note updated successfully!",
    note
  });
}));

// DELETE a note
app.delete("/api/notes/:id", asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      message: "Invalid note ID"
    });
  }

  const note = await Note.findByIdAndDelete(id);

  if (!note) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  res.status(200).json({
    message: "Note deleted successfully!",
    note
  });
}));

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.message);

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON data"
    });
  }

  if (
    err.name === "ValidationError" ||
    err.name === "CastError"
  ) {
    return res.status(400).json({
      message: "Validation failed",
      errors: err.name === "ValidationError"
        ? Object.values(err.errors).map((e) => e.message)
        : undefined
    });
  }

  res.status(500).json({
    message: "Internal Server Error"
  });
});

// Connect database before starting server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
};

startServer();
