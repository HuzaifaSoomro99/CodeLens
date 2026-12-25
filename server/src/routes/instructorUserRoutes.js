import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  getMyStudents,
  updateMyStudent,
  removeMyStudent,
} from "../controllers/instructorUserController.js";

const router = express.Router();

router.use(protect, authorizeRoles("instructor"));

router.get("/students", getMyStudents);
router.patch("/students/:studentId", updateMyStudent);
router.delete("/students/:studentId", removeMyStudent);

export default router;
