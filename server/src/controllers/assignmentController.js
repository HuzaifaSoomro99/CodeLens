import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";

// Create Assignment
export const createAssignment = async (req, res) => {
  try {
    const {
      title,
      description,
      dueDate,
      allowedLanguages,
      maxScore,
    } = req.body;

    const { courseId } = req.params;

    if (!title || !description || !dueDate || !allowedLanguages?.length) {
      return res.status(400).json({
        success: false,
        message: "Title, description, due date and allowed languages are required",
      });
    }

    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }

    if (parsedDueDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Due date must be in the future",
      });
    }

    const course = await Course.findOne({
      _id: courseId,
      instructor: req.user._id,
      isActive: true,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const assignment = await Assignment.create({
      title,
      description,
      course: course._id,
      instructor: req.user._id,
      dueDate: parsedDueDate,
      allowedLanguages,
      maxScore: maxScore ?? 100,
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Assignment created successfully",
      data: { assignment },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create assignment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create assignment",
    });
  }
};

// Get Assignments for a Course
export const getCourseAssignments = async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.courseId,
      instructor: req.user._id,
      isActive: true,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const assignments = await Assignment.find({
      course: course._id,
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: assignments.length,
      data: { assignments },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch assignments",
    });
  }
};

// Get Single Assignment
export const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.id,
      instructor: req.user._id,
      isActive: true,
    }).populate("course", "title code");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: { assignment },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assignment",
    });
  }
};

// Update Assignment
export const updateAssignment = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "dueDate",
      "allowedLanguages",
      "maxScore",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    if (updates.dueDate !== undefined) {
      updates.dueDate = new Date(updates.dueDate);

      if (
        Number.isNaN(updates.dueDate.getTime()) ||
        updates.dueDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Due date must be a valid future date",
        });
      }
    }

    const assignment = await Assignment.findOneAndUpdate(
      {
        _id: req.params.id,
        instructor: req.user._id,
        isActive: true,
        status: "draft",
      },
      updates,
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Draft assignment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Assignment updated successfully",
      data: { assignment },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update assignment",
    });
  }
};

// Publish Assignment
export const publishAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndUpdate(
      {
        _id: req.params.id,
        instructor: req.user._id,
        isActive: true,
        status: "draft",
        dueDate: { $gt: new Date() },
      },
      { status: "published" },
      { new: true }
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Valid draft assignment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Assignment published successfully",
      data: { assignment },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to publish assignment",
    });
  }
};

// Close Assignment
export const closeAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndUpdate(
      {
        _id: req.params.id,
        instructor: req.user._id,
        isActive: true,
        status: "published",
      },
      { status: "closed" },
      { new: true }
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Published assignment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Assignment closed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to close assignment",
    });
  }
};
