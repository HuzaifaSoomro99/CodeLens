import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getAssignmentSubmissions,
  gradeSubmission,
} from "../controllers/instructorSubmissionController.js";

const router = express.Router();

router.use(protect, authorizeRoles("instructor"));

router.get("/assignment/:assignmentId", getAssignmentSubmissions);

router.patch("/:submissionId/grade", gradeSubmission);

export default router;
