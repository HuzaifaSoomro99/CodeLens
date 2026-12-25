import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createSubmission,
  getMySubmissions,
  getMyResults,
  retryAIReview,
} from "../controllers/submissionController.js";

const router = express.Router();

router.use(protect, authorizeRoles("student"));

router.get("/my-submissions", getMySubmissions);
router.get("/my-results", getMyResults);

router.post("/:assignmentId", createSubmission);

// Retry AI review
router.post("/:submissionId/retry-ai-review", retryAIReview);

export default router;
