import express from "express";
import { getRooms, getRoomById } from "../controllers/roomController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Toutes les routes de ce fichier exigent d'être authentifié
router.use(protect);

router.get("/", getRooms);
router.get("/:id", getRoomById);

export default router;
