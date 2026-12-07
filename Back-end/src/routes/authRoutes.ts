import express from "express";
import rateLimit from "express-rate-limit";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Limite les tentatives de connexion (LOGIN_RATE_LIMIT=0 désactive la limite)
const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: () => Number(process.env.LOGIN_RATE_LIMIT ?? 20),
	skip: () => Number(process.env.LOGIN_RATE_LIMIT ?? 20) === 0,
	standardHeaders: true,
	legacyHeaders: false,
	message: { success: false, message: "Trop de tentatives, réessayez plus tard." },
});

// Route d'inscription : POST /api/auth/register
router.post("/register", register);

// Route de connexion : POST /api/auth/login
router.post("/login", loginLimiter, login);

// Utilisateur de la session : GET /api/auth/me
router.get("/me", protect, getMe);

export default router;
