import express from "express";
import {
	createBooking,
	getMyBookings,
	cancelBooking,
} from "../controllers/bookingController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Toutes les routes de ce fichier exigent d'être authentifié
router.use(protect);

router.route("/").get(getMyBookings).post(createBooking);

router.route("/:id").delete(cancelBooking);

export default router;
