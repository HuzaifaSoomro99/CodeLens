import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import PeerReview from "../models/PeerReview.js";

// Verify instructor owns the assignment
const verifyAssignmentOwnership = async (assignmentId, instructorId) => {
  const assignment = await Assignment.findById(assignmentId);

  if (!assignment || !assignment.isActive) {
    return { error: "not_found" };
  }

  const course = await Course.findOne({
    _id: assignment.course,
    instructor: instructorId,
    isActive: true,
  });

  if (!course) {
    return { error: "forbidden" };
  }

  return { assignment };
};

// Get all submissions with AI reviews and peer reviews
export const getAssignmentSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const result = await verifyAssignmentOwnership(
      assignmentId,
      req.user._id
    );

    if (result.error === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (result.error === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these submissions",
      });
    }

    const submissions = await Submission.find({
      assignment: assignmentId,
    })
      .populate("student", "name email")
      .sort({ submittedAt: -1 })
      .lean();

    const peerReviews = await PeerReview.find({
      assignment: assignmentId,
    })
      .populate("reviewer", "name email")
      .sort({ reviewedAt: -1 })
      .lean();

    const reviewsBySubmission = {};

    for (const review of peerReviews) {
      const submissionId = review.submission.toString();

      if (!reviewsBySubmission[submissionId]) {
        reviewsBySubmission[submissionId] = [];
      }

      reviewsBySubmission[submissionId].push(review);
    }

    const submissionsWithReviews = submissions.map((submission) => ({
      ...submission,
      peerReviews:
        reviewsBySubmission[submission._id.toString()] || [],
    }));

    return res.status(200).json({
      success: true,
      count: submissionsWithReviews.length,
      data: {
        submissions: submissionsWithReviews,
      },
    });
  } catch (error) {
    console.error("Instructor submissions error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch submissions",
    });
  }
};

// Grade a student submission
export const gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, feedback } = req.body;

    if (
      score === undefined ||
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative score is required",
      });
    }

    if (
      feedback !== undefined &&
      (typeof feedback !== "string" || feedback.length > 5000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Feedback must be a string of at most 5000 characters",
      });
    }

    const submission = await Submission.findById(submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const result = await verifyAssignmentOwnership(
      submission.assignment,
      req.user._id
    );

    if (result.error === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (result.error === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to grade this submission",
      });
    }

    if (score > result.assignment.maxScore) {
      return res.status(400).json({
        success: false,
        message: `Score cannot exceed ${result.assignment.maxScore}`,
      });
    }

    if (submission.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Only successfully executed submissions can be graded",
      });
    }

    submission.score = score;
    submission.feedback = feedback?.trim() || null;

    await submission.save();

    return res.status(200).json({
      success: true,
      message: "Submission graded successfully",
      data: { submission },
    });
  } catch (error) {
    console.error("Grade submission error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to grade submission",
    });
  }
};
