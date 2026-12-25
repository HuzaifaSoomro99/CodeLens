import User from "../models/User.js";
import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import PeerReview from "../models/PeerReview.js";

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    // ADMIN ANALYTICS
    if (role === "admin") {
      const [
        totalTeachers,
        activeTeachers,
        totalStudents,
        totalCourses,
        totalAssignments,
        totalSubmissions,
      ] = await Promise.all([
        User.countDocuments({ role: "instructor" }),
        User.countDocuments({ role: "instructor", isActive: true }),
        User.countDocuments({ role: "student" }),
        Course.countDocuments(),
        Assignment.countDocuments(),
        Submission.countDocuments(),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          totalTeachers,
          activeTeachers,
          totalStudents,
          totalCourses,
          totalAssignments,
          totalSubmissions,
        },
      });
    }

    // INSTRUCTOR ANALYTICS
    if (role === "instructor") {
      const courses = await Course.find({
        instructor: userId,
        isActive: true,
      }).select("_id students");

      const studentIds = [
        ...new Set(
          courses.flatMap((course) =>
            course.students.map((student) => student.toString())
          )
        ),
      ];

      const courseIds = courses.map((course) => course._id);

      const assignmentIds = await Assignment.find({
        instructor: userId,
        isActive: true,
      }).distinct("_id");

      const [
        totalAssignments,
        totalSubmissions,
        gradedSubmissions,
        completedPeerReviews,
      ] = await Promise.all([
        Assignment.countDocuments({
          instructor: userId,
          isActive: true,
        }),
        Submission.countDocuments({
          assignment: { $in: assignmentIds },
        }),
        Submission.countDocuments({
          assignment: { $in: assignmentIds },
          score: { $ne: null },
        }),
        PeerReview.countDocuments({
          assignment: { $in: assignmentIds },
          status: "completed",
        }),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          totalCourses: courses.length,
          totalStudents: studentIds.length,
          totalAssignments,
          totalSubmissions,
          gradedSubmissions,
          pendingGrading: Math.max(
            0,
            totalSubmissions - gradedSubmissions
          ),
          completedPeerReviews,
        },
      });
    }

    // STUDENT ANALYTICS
    if (role === "student") {
      const courses = await Course.find({
        students: userId,
        isActive: true,
      }).select("_id");

      const courseIds = courses.map((course) => course._id);

      const assignments = await Assignment.find({
        course: { $in: courseIds },
        isActive: true,
        status: { $in: ["published", "closed"] },
      }).distinct("_id");

      const [
        totalSubmissions,
        gradedSubmissions,
        averageAiScore,
        completedReviews,
        submittedAssignmentIds,
      ] = await Promise.all([
        Submission.countDocuments({
          student: userId,
          assignment: { $in: assignments },
        }),
        Submission.countDocuments({
          student: userId,
          assignment: { $in: assignments },
          score: { $ne: null },
        }),
        Submission.aggregate([
          {
            $match: {
              student: userId,
              assignment: { $in: assignments },
              aiScore: { $ne: null },
            },
          },
          {
            $group: {
              _id: null,
              average: { $avg: "$aiScore" },
            },
          },
        ]),
        PeerReview.countDocuments({
          reviewer: userId,
          status: "completed",
        }),
        Submission.distinct("assignment", {
          student: userId,
          assignment: { $in: assignments },
        }),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          totalCourses: courses.length,
          totalAssignments: assignments.length,
          totalSubmissions,
          pendingSubmissions: Math.max(
            0,
            assignments.length - submittedAssignmentIds.length
          ),
          gradedSubmissions,
          averageAiScore: averageAiScore[0]?.average
            ? Math.round(averageAiScore[0].average)
            : 0,
          completedPeerReviews: completedReviews,
        },
      });
    }

    return res.status(403).json({
      success: false,
      message: "Unauthorized role",
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard analytics",
    });
  }
};
