import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  startPeerReview,
  getAssignedReviews,
  submitPeerReview,
  submitFollowUpAnswers,
  getMyReviewResults,
} from "../controllers/peerReviewController.js";

const router = express.Router();

// Instructor starts peer review
router.post(
  "/assignments/:assignmentId/start",
  protect,
  authorizeRoles("instructor"),
  startPeerReview
);

// Student peer review routes
router.use(protect, authorizeRoles("student"));

router.get("/assigned", getAssignedReviews);
router.get("/my-results", getMyReviewResults);

router.post("/:reviewId/submit", submitPeerReview);

router.post(
  "/:reviewId/follow-up",
  submitFollowUpAnswers
);

export default router;
