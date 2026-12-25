import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    language: {
      type: String,
      enum: ["javascript", "python", "cpp"],
      required: true,
    },

    sourceCode: {
      type: String,
      required: true,
      maxlength: 100000,
    },

    status: {
      type: String,
      enum: ["submitted", "queued", "processing", "completed", "failed"],
      default: "submitted",
    },

    // Instructor's assignment marks
    score: {
      type: Number,
      default: null,
      min: 0,
    },

    // AI-generated code quality score (0-100)
    aiScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },

    // Instructor's feedback
    feedback: {
      type: String,
      default: null,
    },

    // Independent AI code review
    aiReview: {
      type: String,
      default: null,
      maxlength: 50000,
    },

    executionOutput: {
      type: String,
      default: null,
      maxlength: 50000,
    },

    executionError: {
      type: String,
      default: null,
      maxlength: 50000,
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

submissionSchema.index({
  assignment: 1,
  student: 1,
  submittedAt: -1,
});

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
