import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    allowedLanguages: {
      type: [{
        type: String,
        enum: ["javascript", "python", "cpp"],
      }],
      required: true,
      validate: {
        validator: (languages) => languages.length > 0,
        message: "At least one programming language is required",
      },
    },

    maxScore: {
      type: Number,
      default: 100,
      min: 1,
      max: 1000,
    },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

assignmentSchema.index({ course: 1, createdAt: -1 });

const Assignment = mongoose.model("Assignment", assignmentSchema);

export default Assignment;
