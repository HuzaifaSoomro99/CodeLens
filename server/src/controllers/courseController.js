import { randomBytes } from "crypto";
import Course from "../models/Course.js";

// Generate unique course code
const generateCourseCode = async (title) => {
  const prefix = title
    .replace(/[^a-zA-Z]/g, "")
    .substring(0, 3)
    .toUpperCase()
    .padEnd(3, "X");

  let code;
  let exists = true;

  while (exists) {
    const suffix = randomBytes(3).toString("hex").toUpperCase();
    code = `${prefix}-${suffix}`;
    exists = await Course.exists({ code });
  }

  return code;
};

// Create Course
export const createCourse = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const code = await generateCourseCode(title);

    const course = await Course.create({
      title,
      description,
      code,
      instructor: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: { course },
    });
  } catch (error) {
    console.error("Create course error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create course",
    });
  }
};

// Get Instructor Courses
export const getInstructorCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      instructor: req.user._id,
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      data: { courses },
    });
  } catch (error) {
    console.error("Get courses error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
    });
  }
};

// Get Single Course
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      instructor: req.user._id,
      isActive: true,
    }).populate("students", "name email");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: { course },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course",
    });
  }
};

// Update Course
export const updateCourse = async (req, res) => {
  try {
    const { title, description } = req.body;

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const course = await Course.findOneAndUpdate(
      {
        _id: req.params.id,
        instructor: req.user._id,
        isActive: true,
      },
      updates,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: { course },
    });
  } catch (error) {
    console.error("Update course error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update course",
    });
  }
};

// Deactivate Course
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndUpdate(
      {
        _id: req.params.id,
        instructor: req.user._id,
        isActive: true,
      },
      { isActive: false },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course deactivated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to deactivate course",
    });
  }
};