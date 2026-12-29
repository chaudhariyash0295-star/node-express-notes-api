const express = require("express");

const app = express();
const PORT = 5000;

// JSON middleware
app.use(express.json());

// Notes array
let notes = [
  {
    id: 1,
    title: "First Note",
    content: "This is my first note."
  },
  {
    id: 2,
    title: "Learning Node.js",
    content: "I am learning Express REST API."
  }
];

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Notes API is running successfully!"
  });
});

// GET all notes
app.get("/api/notes", (req, res) => {
  res.status(200).json(notes);
});

// GET note by ID
app.get("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Invalid note ID"
    });
  }

  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  res.status(200).json(note);
});
// POST - Create a new note
app.post("/api/notes", (req, res) => {
  const { title, content } = req.body;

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

  const newNote = {
    id: notes.length > 0
      ? Math.max(...notes.map((note) => note.id)) + 1
      : 1,
    title: title.trim(),
    content: content.trim()
  };

  notes.push(newNote);

  res.status(201).json({
    message: "Note created successfully!",
    note: newNote
  });
});

// PUT - Update an existing note
app.put("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const { title, content } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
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

  const noteIndex = notes.findIndex((note) => note.id === id);

  if (noteIndex === -1) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  notes[noteIndex] = {
    id,
    title: title.trim(),
    content: content.trim()
  };

  res.status(200).json({
    message: "Note updated successfully!",
    note: notes[noteIndex]
  });
});

// DELETE - Delete a note
app.delete("/api/notes/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Invalid note ID"
    });
  }

  const noteIndex = notes.findIndex((note) => note.id === id);

  if (noteIndex === -1) {
    return res.status(404).json({
      message: "Note not found"
    });
  }

  const deletedNote = notes.splice(noteIndex, 1)[0];

  res.status(200).json({
    message: "Note deleted successfully!",
    note: deletedNote
  });
});

// Basic error-handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    message:
      statusCode === 400
        ? "Invalid JSON data"
        : "Internal Server Error"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});