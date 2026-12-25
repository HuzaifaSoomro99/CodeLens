import Course from "../models/Course.js";
import User from "../models/User.js";

// Get students enrolled in instructor's courses
export const getMyStudents = async (req, res) => {
  try {
    const courses = await Course.find({
      instructor: req.user._id,
    }).populate("students", "name email role isActive createdAt");

    const studentsMap = new Map();

    courses.forEach((course) => {
      course.students.forEach((student) => {
        if (student.role !== "student") return;

        const id = student._id.toString();

        if (!studentsMap.has(id)) {
          studentsMap.set(id, {
            ...student.toObject(),
            courses: [],
          });
        }

        studentsMap.get(id).courses.push({
          id: course._id,
          title: course.title,
          code: course.code,
        });
      });
    });

    const students = Array.from(studentsMap.values());

    return res.status(200).json({
      success: true,
      count: students.length,
      data: { students },
    });
  } catch (error) {
    console.error("Get instructor students error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
    });
  }
};

// Update a student belonging to instructor's courses
export const updateMyStudent = async (req, res) => {
  try {
    const { name, email } = req.body;
    const studentId = req.params.studentId;

    const enrolled = await Course.exists({
      instructor: req.user._id,
      students: studentId,
    });

    if (!enrolled) {
      return res.status(404).json({
        success: false,
        message: "Student not found in your courses",
      });
    }

    const student = await User.findOne({
      _id: studentId,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (name !== undefined) {
      student.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();

      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: studentId },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

      student.email = normalizedEmail;
    }

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: {
        student: {
          id: student._id,
          name: student.name,
          email: student.email,
          isActive: student.isActive,
        },
      },
    });
  } catch (error) {
    console.error("Update student error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update student",
    });
  }
};

// Remove student from this instructor's courses only
export const removeMyStudent = async (req, res) => {
  try {
    const result = await Course.updateMany(
      {
        instructor: req.user._id,
        students: req.params.studentId,
      },
      {
        $pull: { students: req.params.studentId },
      }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found in your courses",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student removed from your courses successfully",
    });
  } catch (error) {
    console.error("Remove student error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to remove student",
    });
  }
};
