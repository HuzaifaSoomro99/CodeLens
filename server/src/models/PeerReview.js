import mongoose from "mongoose";

const peerReviewSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },

    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true,
    },

    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    strengths: {
      type: String,
      maxlength: 3000,
      default: "",
    },

    improvements: {
      type: String,
      maxlength: 3000,
      default: "",
    },

    suggestions: {
      type: String,
      maxlength: 3000,
      default: "",
    },

    followUpQuestions: [
      {
        question: {
          type: String,
          required: true,
        },
        answer: {
          type: String,
          default: "",
        },
      },
    ],

    followUpGeneratedAt: {
      type: Date,
      default: null,
    },

    followUpCompletedAt: {
      type: Date,
      default: null,
    },

    reviewScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    aiEvaluation: {
      type: String,
      default: "",
    },

    aiBaselineReview: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "follow_up_pending", "completed"],
      default: "pending",
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

peerReviewSchema.index(
  { submission: 1, reviewer: 1 },
  { unique: true }
);

peerReviewSchema.index({ assignment: 1, reviewer: 1, status: 1 });

export default mongoose.model("PeerReview", peerReviewSchema);
