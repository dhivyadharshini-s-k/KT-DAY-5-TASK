const express = require("express");
const mongoose = require("mongoose");
const Book = require("./models/Book");

const app = express();
app.use(express.json());

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/libraryDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* =========================
   CREATE – Add One Book
   ========================= */
app.post("/books", async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* =========================
   CREATE – Add Multiple Books
   ========================= */
app.post("/books/bulk", async (req, res) => {
  try {
    const books = await Book.insertMany(req.body);
    res.status(201).json(books);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* =========================
   READ – Get All Books
   ========================= */
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

/* =========================
   READ – By Category
   ========================= */
app.get("/books/category/:category", async (req, res) => {
  const books = await Book.find({ category: req.params.category });
  res.json(books);
});

/* =========================
   READ – Published After 2015
   ========================= */
app.get("/books/after/2015", async (req, res) => {
  const books = await Book.find({ publishedYear: { $gt: 2015 } });
  res.json(books);
});

/* =========================
   READ – Get Book by ID
   ========================= */
app.get("/books/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


/* =========================
   UPDATE – Increase / Decrease Copies
   ========================= */
app.put("/books/copies/:id", async (req, res) => {
  const { change } = req.body;

  const book = await Book.findById(req.params.id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (book.availableCopies + change < 0) {
    return res.status(400).json({ error: "Negative copies not allowed" });
  }

  book.availableCopies += change;
  await book.save();
  res.json(book);
});

/* =========================
   UPDATE – Change Category
   ========================= */
app.put("/books/category/:id", async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { category: req.body.category },
    { new: true }
  );

  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  res.json(book);
});

/* =========================
   DELETE – Only if Copies = 0
   ========================= */
app.delete("/books/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);

  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (book.availableCopies !== 0) {
    return res.status(400).json({ error: "Book copies not zero" });
  }

  await book.deleteOne();
  res.json({ message: "Book deleted successfully" });
});

// Server Start
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
