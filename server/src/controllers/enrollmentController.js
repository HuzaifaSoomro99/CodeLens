import Course from "../models/Course.js";

// Enroll Student in Course
export const enrollCourse = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Course code is required",
      });
    }

    const course = await Course.findOne({
      code: code.toUpperCase().trim(),
      isActive: true,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found or inactive",
      });
    }

    if (course.instructor.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Instructor cannot enroll in their own course",
      });
    }

    if (course.students.some(
      (studentId) => studentId.toString() === req.user._id.toString()
    )) {
      return res.status(409).json({
        success: false,
        message: "Already enrolled in this course",
      });
    }

    course.students.push(req.user._id);
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Successfully enrolled in course",
      data: {
        course: {
          id: course._id,
          title: course.title,
          code: course.code,
        },
      },
    });
  } catch (error) {
    console.error("Enrollment error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Course enrollment failed",
    });
  }
};

// Get Student Enrolled Courses
export const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      students: req.user._id,
      isActive: true,
    })
      .populate("instructor", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      data: { courses },
    });
  } catch (error) {
    console.error("Student courses error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrolled courses",
    });
  }
};
