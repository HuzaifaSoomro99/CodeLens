import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";

import { executeJavaScript } from "../services/codeExecutionService.js";
import { executePython } from "../services/pythonExecutionService.js";
import { executeCpp } from "../services/cppExecutionService.js";
import { reviewCode } from "../services/codeReviewService.js";

// Submit source code
export const createSubmission = async (req, res) => {
  try {
    const { language, sourceCode } = req.body;
    const { assignmentId } = req.params;

    if (
      !language ||
      typeof sourceCode !== "string" ||
      !sourceCode.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Language and source code are required",
      });
    }

    if (!["javascript", "python", "cpp"].includes(language)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported programming language",
      });
    }

    if (sourceCode.length > 100000) {
      return res.status(400).json({
        success: false,
        message: "Source code cannot exceed 100,000 characters",
      });
    }

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      status: "published",
      isActive: true,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Published assignment not found",
      });
    }

    if (assignment.dueDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Assignment submission deadline has passed",
      });
    }

    if (!assignment.allowedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        message: "This programming language is not allowed",
      });
    }

    const enrolled = await Course.exists({
      _id: assignment.course,
      students: req.user._id,
      isActive: true,
    });

    if (!enrolled) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
      });
    }

    // Prevent duplicate submission
    const existingSubmission = await Submission.findOne({
      assignment: assignment._id,
      student: req.user._id,
    }).select("_id");

    if (existingSubmission) {
      return res.status(409).json({
        success: false,
        message:
          "You have already submitted this assignment. Resubmission is not allowed.",
      });
    }

    const submission = await Submission.create({
      assignment: assignment._id,
      student: req.user._id,
      language,
      sourceCode,
      status: "processing",
    });

    // Execute code
    try {
      let result;

      if (language === "javascript") {
        result = await executeJavaScript(sourceCode);
      } else if (language === "python") {
        result = await executePython(sourceCode);
      } else {
        result = await executeCpp(sourceCode);
      }

      submission.status = result.success ? "completed" : "failed";
      submission.executionOutput = result.output || null;
      submission.executionError = result.error || null;
    } catch (executionError) {
      console.error("Code execution failed:", executionError.message);

      submission.status = "failed";
      submission.executionOutput = null;
      submission.executionError = executionError.message;
    }

    // Generate independent AI code review and score
    try {
      const aiResult = await reviewCode(language, sourceCode);

      submission.aiScore = aiResult.score;
      submission.aiReview = aiResult.review;
    } catch (aiError) {
      console.error("AI code review failed:", aiError.message);

      submission.aiScore = null;
      submission.aiReview = null;
    }

    await submission.save();

    return res.status(201).json({
      success: true,
      message: "Code submitted successfully",
      data: {
        submission: submission.toObject(),
        aiReviewStatus: submission.aiReview ? "completed" : "unavailable",
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "You have already submitted this assignment. Resubmission is not allowed.",
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID",
      });
    }

    console.error("Submission error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to submit code",
    });
  }
};

// Get student's submission history
export const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({
      student: req.user._id,
    })
      .populate("assignment", "title dueDate maxScore status")
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      count: submissions.length,
      data: { submissions },
    });
  } catch (error) {
    console.error("Submission history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch submissions",
    });
  }
};

// Get student's graded results
export const getMyResults = async (req, res) => {
  try {
    const submissions = await Submission.find({
      student: req.user._id,
      score: { $ne: null },
    })
      .populate("assignment", "title dueDate maxScore")
      .select(
        "assignment language score aiScore aiReview feedback submittedAt executionOutput"
      )
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      count: submissions.length,
      data: { results: submissions },
    });
  } catch (error) {
    console.error("Student results error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch results",
    });
  }
};

// Retry AI review for an existing submission
export const retryAIReview = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await Submission.findOne({
      _id: submissionId,
      student: req.user._id,
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const aiResult = await reviewCode(
      submission.language,
      submission.sourceCode
    );

    submission.aiScore = aiResult.score;
    submission.aiReview = aiResult.review;

    await submission.save();

    return res.status(200).json({
      success: true,
      message: "AI review generated successfully",
      data: {
        submissionId: submission._id,
        aiScore: submission.aiScore,
        aiReview: submission.aiReview,
        aiReviewStatus: "completed",
      },
    });
  } catch (error) {
    console.error("AI review retry error:", error.message);

    return res.status(503).json({
      success: false,
      message:
        "AI review is temporarily unavailable. Please try again later.",
    });
  }
};
