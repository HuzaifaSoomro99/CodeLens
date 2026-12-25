import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import instructorRoutes from "./routes/instructorRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import studentAssignmentRoutes from "./routes/studentAssignmentRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import instructorSubmissionRoutes from "./routes/instructorSubmissionRoutes.js";
import peerReviewRoutes from "./routes/peerReviewRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import instructorUserRoutes from "./routes/instructorUserRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CodeLens API is running",
  });
});

app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "CodeLens API is healthy",
    database: "connected",
  });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/instructor", instructorRoutes);
app.use("/api/v1/student", studentRoutes);
app.use("/api/v1/courses", courseRoutes);
app.use("/api/v1/enrollments", enrollmentRoutes);
app.use("/api/v1/assignments", assignmentRoutes);
app.use("/api/v1/student/assignments", studentAssignmentRoutes);
app.use("/api/v1/submissions", submissionRoutes);
app.use("/api/v1/instructor/submissions", instructorSubmissionRoutes);
app.use("/api/v1/peer-reviews", peerReviewRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/instructor/users", instructorUserRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`CodeLens API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
