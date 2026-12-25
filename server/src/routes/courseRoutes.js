import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createCourse,
  getInstructorCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController.js";

const router = express.Router();

// All course routes require instructor authentication
router.use(protect, authorizeRoles("instructor"));

// Create Course
router.post("/", createCourse);

// Get All Instructor Courses
router.get("/", getInstructorCourses);

// Get Single Course
router.get("/:id", getCourseById);

// Update Course
router.put("/:id", updateCourse);

// Deactivate Course
router.delete("/:id", deleteCourse);

export default router;
