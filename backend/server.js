import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dns from "dns";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import adminRoutes from "./routes/adminRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import noticeRoutes from "./routes/noticeRoutes.js";

dns.setDefaultResultOrder("ipv4first");

// Connect to MongoDB
connectDB();

// ES6 modules don't have __dirname by default, so we recreate it
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ================== MIDDLEWARE ==================
app.use(cors()); // allows frontend (different port) to call this API
app.use(express.json()); // parses incoming JSON request bodies
app.use(express.urlencoded({ extended: true })); // parses form data

// Serve uploaded files (PDF/Images) as static files
// Example: http://localhost:5000/uploads/file-12345.pdf
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ================== ROUTES ==================
app.use("/api/admin", adminRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/notice", noticeRoutes);

// ================== TEST ROUTE ==================
app.get("/", (req, res) => {
  res.send("Digital Notice Board API is running...");
});
app.get("/health", async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.send("OK");
  } catch {
    res.status(500).send("DB down");
  }
});

// ================== 404 HANDLER ==================
// Runs when no route matches the request
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ================== GLOBAL ERROR HANDLER ==================
// Catches errors thrown anywhere in the app (like Multer file errors)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Something went wrong on the server",
  });
});

// ================== START SERVER ==================
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on port ${PORT}`);
});