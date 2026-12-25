import bcrypt from "bcryptjs";
import User from "../models/User.js";

// Create Teacher
export const createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const teacher = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "instructor",
    });

    return res.status(201).json({
      success: true,
      message: "Teacher created successfully",
      data: {
        teacher: {
          id: teacher._id,
          name: teacher.name,
          email: teacher.email,
          role: teacher.role,
          isActive: teacher.isActive,
        },
      },
    });
  } catch (error) {
    console.error("Create teacher error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create teacher",
    });
  }
};

// Get All Teachers
export const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "instructor" })
      .select("name email role isActive createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: teachers.length,
      data: { teachers },
    });
  } catch (error) {
    console.error("Get teachers error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch teachers",
    });
  }
};

// Update Teacher
export const updateTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const teacher = await User.findOne({
      _id: req.params.teacherId,
      role: "instructor",
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    if (name !== undefined) {
      teacher.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: teacher._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

      teacher.email = normalizedEmail;
    }

    if (password !== undefined && password !== "") {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters",
        });
      }

      teacher.password = await bcrypt.hash(password, 12);
    }

    await teacher.save();

    return res.status(200).json({
      success: true,
      message: "Teacher updated successfully",
      data: {
        teacher: {
          id: teacher._id,
          name: teacher.name,
          email: teacher.email,
          role: teacher.role,
          isActive: teacher.isActive,
        },
      },
    });
  } catch (error) {
    console.error("Update teacher error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update teacher",
    });
  }
};

// Permanently Remove Teacher
export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findOneAndDelete({
      _id: req.params.teacherId,
      role: "instructor",
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Teacher removed successfully",
    });
  } catch (error) {
    console.error("Remove teacher error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to remove teacher",
    });
  }
};

// ===============================
// STUDENT MANAGEMENT
// ===============================

// Create Student
export const createStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const student = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: {
        student: {
          id: student._id,
          name: student.name,
          email: student.email,
          role: student.role,
          isActive: student.isActive,
        },
      },
    });
  } catch (error) {
    console.error("Create student error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create student",
    });
  }
};

// Get All Students
export const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("name email role isActive createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      data: { students },
    });
  } catch (error) {
    console.error("Get students error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
    });
  }
};

// Update Student
export const updateStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const student = await User.findOne({
      _id: req.params.studentId,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }
      student.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: student._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

      student.email = normalizedEmail;
    }

    if (password !== undefined && password !== "") {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters",
        });
      }

      student.password = await bcrypt.hash(password, 12);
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
          role: student.role,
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

// Permanently Remove Student
export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOneAndDelete({
      _id: req.params.studentId,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student removed successfully",
    });
  } catch (error) {
    console.error("Remove student error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to remove student",
    });
  }
};
