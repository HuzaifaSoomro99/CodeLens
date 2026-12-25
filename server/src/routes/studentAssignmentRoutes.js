import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getStudentCourseAssignments,
  getStudentAssignmentById,
} from "../controllers/studentAssignmentController.js";

const router = express.Router();

// Student authentication and authorization
router.use(protect, authorizeRoles("student"));

// Get published assignments of an enrolled course
router.get("/courses/:courseId", getStudentCourseAssignments);

// Get single published assignment
router.get("/:id", getStudentAssignmentById);

export default router;
