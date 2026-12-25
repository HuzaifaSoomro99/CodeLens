import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createAssignment,
  getCourseAssignments,
  getAssignmentById,
  updateAssignment,
  publishAssignment,
  closeAssignment,
} from "../controllers/assignmentController.js";

const router = express.Router();

// All routes require instructor authentication
router.use(protect, authorizeRoles("instructor"));

// Create assignment for a course
router.post("/courses/:courseId", createAssignment);

// Get all assignments of a course
router.get("/courses/:courseId", getCourseAssignments);

// Get single assignment
router.get("/:id", getAssignmentById);

// Update draft assignment
router.put("/:id", updateAssignment);

// Publish assignment
router.patch("/:id/publish", publishAssignment);

// Close published assignment
router.patch("/:id/close", closeAssignment);

export default router;
