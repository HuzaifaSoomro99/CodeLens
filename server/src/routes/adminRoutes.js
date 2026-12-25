import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createTeacher,
  getTeachers,
  updateTeacher,
  deleteTeacher,
  createStudent,
  getStudents,
  updateStudent,
  deleteStudent,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

// Teacher Management
router.post("/teachers", createTeacher);
router.get("/teachers", getTeachers);
router.patch("/teachers/:teacherId", updateTeacher);
router.delete("/teachers/:teacherId", deleteTeacher);

// Student Management
router.post("/students", createStudent);
router.get("/students", getStudents);
router.patch("/students/:studentId", updateStudent);
router.delete("/students/:studentId", deleteStudent);

export default router;
