import PeerReview from "../models/PeerReview.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Course from "../models/Course.js";

import {
  generateFollowUpQuestions,
  evaluatePeerReview,
} from "../services/codeReviewService.js";

// Instructor starts balanced peer review for a closed assignment
export const startPeerReview = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      instructor: req.user._id,
      status: "closed",
      isActive: true,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Closed assignment not found",
      });
    }

    const existingReview = await PeerReview.findOne({
      assignment: assignment._id,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "Peer review has already been started for this assignment",
      });
    }

    const course = await Course.findById(assignment.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const submissions = await Submission.find({
      assignment: assignment._id,
      student: { $in: course.students },
      status: "completed",
    }).select("_id student");

    const submitterIds = [
      ...new Set(
        submissions.map((submission) =>
          submission.student.toString()
        )
      ),
    ];

    if (submitterIds.length < 2) {
      return res.status(400).json({
        success: false,
        message:
          "At least two different students with completed submissions are required",
      });
    }

    const reviewCounts = {};

    submitterIds.forEach((studentId) => {
      reviewCounts[studentId] = 0;
    });

    const operations = [];

    const shuffledSubmissions = [...submissions].sort(
      () => Math.random() - 0.5
    );

    for (const submission of shuffledSubmissions) {
      const authorId = submission.student.toString();

      const possibleReviewers = submitterIds.filter(
        (studentId) => studentId !== authorId
      );

      if (!possibleReviewers.length) continue;

      const minimumCount = Math.min(
        ...possibleReviewers.map(
          (studentId) => reviewCounts[studentId]
        )
      );

      const leastAssignedReviewers = possibleReviewers.filter(
        (studentId) => reviewCounts[studentId] === minimumCount
      );

      const reviewer =
        leastAssignedReviewers[
          Math.floor(Math.random() * leastAssignedReviewers.length)
        ];

      reviewCounts[reviewer]++;

      operations.push({
        insertOne: {
          document: {
            assignment: assignment._id,
            submission: submission._id,
            reviewer,
          },
        },
      });
    }

    if (operations.length) {
      await PeerReview.bulkWrite(operations, {
        ordered: false,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Balanced peer review started successfully",
      data: {
        submissions: submissions.length,
        reviewAssignments: operations.length,
        reviewDistribution: reviewCounts,
      },
    });
  } catch (error) {
    console.error("Start peer review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to start peer review",
    });
  }
};

// Student views assigned reviews and pending follow-up questions
export const getAssignedReviews = async (req, res) => {
  try {
    const reviews = await PeerReview.find({
      reviewer: req.user._id,
      status: { $in: ["pending", "follow_up_pending"] },
    })
      .select(
        "_id submission assignment status rating strengths improvements suggestions followUpQuestions createdAt"
      )
      .populate({
        path: "submission",
        select: "sourceCode language submittedAt",
      })
      .populate({
        path: "assignment",
        select: "title description",
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: { reviews },
    });
  } catch (error) {
    console.error("Get assigned reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch peer reviews",
    });
  }
};

// Student submits anonymous feedback; AI generates follow-up questions
export const submitPeerReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const {
      rating,
      strengths,
      improvements,
      suggestions,
    } = req.body;

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5 ||
      typeof strengths !== "string" ||
      !strengths.trim() ||
      typeof improvements !== "string" ||
      !improvements.trim() ||
      (suggestions !== undefined &&
        typeof suggestions !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating, strengths and improvements are required",
      });
    }

    const review = await PeerReview.findOne({
      _id: reviewId,
      reviewer: req.user._id,
      status: "pending",
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Pending peer review not found",
      });
    }

    const submission = await Submission.findById(
      review.submission
    ).select("student sourceCode language");

    if (
      !submission ||
      submission.student.toString() === req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot review your own submission",
      });
    }

    const cleanSuggestions =
      typeof suggestions === "string"
        ? suggestions.trim()
        : "";

    const questions = await generateFollowUpQuestions({
      language: submission.language,
      sourceCode: submission.sourceCode,
      rating: Number(rating),
      strengths: strengths.trim(),
      improvements: improvements.trim(),
      suggestions: cleanSuggestions,
    });

    review.rating = Number(rating);
    review.strengths = strengths.trim();
    review.improvements = improvements.trim();
    review.suggestions = cleanSuggestions;

    review.followUpQuestions = questions.map((question) => ({
      question,
      answer: "",
    }));

    review.followUpGeneratedAt = new Date();
    review.status = "follow_up_pending";
    review.reviewedAt = new Date();

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Review submitted. Answer the follow-up questions.",
      data: {
        reviewId: review._id,
        followUpQuestions: review.followUpQuestions.map(
          (item) => item.question
        ),
      },
    });
  } catch (error) {
    console.error("Submit peer review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit peer review or generate questions",
    });
  }
};

// Reviewer submits answers; AI evaluates the peer review
export const submitFollowUpAnswers = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be provided as an array",
      });
    }

    const review = await PeerReview.findOne({
      _id: reviewId,
      reviewer: req.user._id,
      status: "follow_up_pending",
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Pending follow-up review not found",
      });
    }

    if (
      answers.length !== review.followUpQuestions.length ||
      answers.some(
        (answer) =>
          typeof answer !== "string" || !answer.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please answer all follow-up questions",
      });
    }

    const submission = await Submission.findById(
      review.submission
    ).select("sourceCode language aiReview");

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Original submission not found",
      });
    }

    if (!submission.aiReview) {
      return res.status(400).json({
        success: false,
        message: "Independent AI code review is not available yet",
      });
    }

    const completedQuestions = review.followUpQuestions.map(
      (item, index) => ({
        question: item.question,
        answer: answers[index].trim(),
      })
    );

    const evaluation = await evaluatePeerReview({
      language: submission.language,
      sourceCode: submission.sourceCode,
      rating: review.rating,
      strengths: review.strengths,
      improvements: review.improvements,
      suggestions: review.suggestions,
      followUpQuestions: completedQuestions,
      aiBaselineReview: submission.aiReview,
    });

    review.followUpQuestions = completedQuestions;
    review.followUpCompletedAt = new Date();
    review.reviewScore = evaluation.score;
    review.aiEvaluation = evaluation.evaluation;
    review.aiBaselineReview = submission.aiReview;
    review.status = "completed";

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Follow-up answers submitted and evaluated successfully",
      data: {
        reviewScore: review.reviewScore,
        aiEvaluation: review.aiEvaluation,
        aiBaselineReview: review.aiBaselineReview,
      },
    });
  } catch (error) {
    console.error("Submit follow-up answers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to evaluate peer review",
    });
  }
};

// Reviewer sees only their own completed review results
export const getMyReviewResults = async (req, res) => {
  try {
    const reviews = await PeerReview.find({
      reviewer: req.user._id,
      status: "completed",
    })
      .select(
        "_id assignment submission rating strengths improvements suggestions followUpQuestions reviewScore aiEvaluation aiBaselineReview reviewedAt followUpCompletedAt"
      )
      .populate({
        path: "assignment",
        select: "title",
      })
      .sort({ followUpCompletedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: { reviews },
    });
  } catch (error) {
    console.error("Get my review results error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your review results",
    });
  }
};
