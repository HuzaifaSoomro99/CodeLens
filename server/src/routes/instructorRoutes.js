import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/dashboard",
  protect,
  authorizeRoles("instructor"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Instructor Dashboard",
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          role: req.user.role,
        },
      },
    });
  }
);

export default router;
