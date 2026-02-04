import express from "express";
import session from "express-session";
import dotenv from "dotenv";
import { connectDB } from "./db.mjs";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import fileUpload from "express-fileupload";

// Route imports
import registerRoutes from "./routes/register.mjs";
import loginRoutes from "./routes/login.mjs";
import usersRoutes from "./routes/users.mjs";
import profileRoutes from "./routes/profile.mjs";
import searchRoutes from "./routes/search.mjs";
import feedRoutes from "./routes/feed.mjs";
import contentsRoutes from "./routes/contents.mjs";
import f1Routes from "./routes/f1.mjs";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const STUDENT_ID = "M01043531";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to MongoDB
await connectDB();

// Middleware setup
app.use(cors({ origin: "http://127.0.0.1:5500", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// Session configuration
app.use(
  session({
    secret: "pitstoptalk_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 3600000,
      sameSite: "lax",
      secure: false,
    },
  })
);

// Mount API routes
app.use(`/${STUDENT_ID}/register`, registerRoutes);
app.use(`/${STUDENT_ID}/login`, loginRoutes);
app.use(`/${STUDENT_ID}/users`, usersRoutes);
app.use(`/${STUDENT_ID}/profile`, profileRoutes);
app.use(`/${STUDENT_ID}/search`, searchRoutes);
app.use(`/${STUDENT_ID}/feed`, feedRoutes);
app.use(`/${STUDENT_ID}/contents`, contentsRoutes);
app.use(`/${STUDENT_ID}/f1`, f1Routes);

// Handle undefined API routes
app.get(`/${STUDENT_ID}/*`, (req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found." });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
