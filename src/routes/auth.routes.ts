import express from "express";

import {
  getProfile,
  login,
  signup,
  getAllUsers,
} from "../controllers/auth.controller";
import authenticateUser from "../middlewares/authenticate";

const router = express.Router();

// User Signup
router.post("/signup", signup);

// User Login
router.post("/login", login);

// // Refresh Token
// router.post("/refresh-token", refreshToken);

// // Get User Profile (Protected)
router.get("/me", authenticateUser, getProfile);
router.get("/getall", authenticateUser, getAllUsers);

// User Logout (Protected)
// router.post("/sign-out", authenticateUser , logout);

// Change Password (Protected)
// router.post("/change-password", authenticateUser, changePassword);

export default router;
