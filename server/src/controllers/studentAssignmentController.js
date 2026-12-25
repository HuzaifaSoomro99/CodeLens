import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";

// Get published assignments for an enrolled course
export const getStudentCourseAssignments = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOne({
      _id: courseId,
      students: req.user._id,
      isActive: true,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Enrolled course not found",
      });
    }

    const assignments = await Assignment.find({
      course: course._id,
      status: "published",
      isActive: true,
    })
      .select("-instructor -__v")
      .sort({ dueDate: 1 });

    return res.status(200).json({
      success: true,
      count: assignments.length,
      data: { assignments },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    console.error("Student assignments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assignments",
    });
  }
};

// Get a single published assignment
export const getStudentAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.id,
      status: "published",
      isActive: true,
    }).select("-instructor -__v");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Published assignment not found",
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
