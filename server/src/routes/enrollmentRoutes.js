import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  enrollCourse,
  getMyCourses,
} from "../controllers/enrollmentController.js";

const router = express.Router();

// Student authentication required
router.use(protect, authorizeRoles("student"));

// Enroll in a course
router.post("/enroll", enrollCourse);

// Get enrolled courses
router.get("/my-courses", getMyCourses);

export default router;
