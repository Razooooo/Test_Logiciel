import type { Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import type { AuthRequest } from "../middlewares/authMiddleware.js";
import { validateSlot } from "../utils/validation.js";

const formatBooking = (booking: any) => ({
	id: booking._id,
	roomId: booking.room?._id ?? booking.room,
	roomName: booking.room?.name,
	date: booking.date,
	start: booking.start,
	end: booking.end,
	status: booking.status,
});

// --- CREATE : Réserver une chambre sur un créneau ---
export const createBooking = async (req: AuthRequest, res: Response) => {
	try {
		const { roomId, date, start, end } = req.body ?? {};

		// 1. Valider les données (l'utilisateur vient toujours du token, jamais du corps de la requête)
		if (typeof roomId !== "string" || !mongoose.isValidObjectId(roomId)) {
			return res.status(400).json({ success: false, message: "Identifiant de chambre invalide." });
		}
		const slotError = validateSlot(date, start, end, new Date());
		if (slotError) {
			return res.status(400).json({ success: false, message: slotError });
		}

		// 2. Vérifier que la chambre existe
		const room = await Room.findById(roomId);
		if (!room) {
			return res.status(404).json({ success: false, message: "Chambre introuvable." });
		}

		// 3. Vérifier la disponibilité : aucune réservation active qui chevauche le créneau
		const alreadyBooked = await Booking.exists({
			room: roomId,
			date,
			status: "active",
			start: { $lt: end },
			end: { $gt: start },
		});
		if (alreadyBooked) {
			return res.status(409).json({
				success: false,
				message: "Cette chambre est déjà réservée sur ce créneau.",
			});
		}

		// 4. Enregistrer la réservation
		const booking = new Booking({
			user: req.user?.userId,
			room: roomId,
			date,
			start,
			end,
		});
		const savedBooking = await booking.save();

		res.status(201).json({
			success: true,
			message: "Réservation confirmée.",
			data: formatBooking({ _id: savedBooking._id, room, date, start, end, status: savedBooking.status }),
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de la création de la réservation",
		});
	}
};

// --- READ : Historique des réservations de l'utilisateur ---
export const getMyBookings = async (req: AuthRequest, res: Response) => {
	try {
		const bookings = await Booking.find({ user: req.user?.userId })
			.populate("room", "name")
			.sort({ date: -1, start: -1 });

		res.status(200).json({
			success: true,
			data: bookings.map((booking) => formatBooking(booking)),
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de la récupération des réservations",
		});
	}
};

// --- DELETE : Annuler une réservation (annulation logique, le créneau est libéré) ---
export const cancelBooking = async (req: AuthRequest, res: Response) => {
	try {
		const id = String(req.params.id);
		if (!mongoose.isValidObjectId(id)) {
			return res.status(400).json({ success: false, message: "Identifiant invalide." });
		}

		const booking = await Booking.findById(id);

		// 404 aussi pour la réservation d'un autre utilisateur : on ne révèle pas son existence
		if (!booking || String(booking.user) !== req.user?.userId) {
			return res.status(404).json({ success: false, message: "Réservation introuvable." });
		}
		if (booking.status === "cancelled") {
			return res.status(409).json({ success: false, message: "Réservation déjà annulée." });
		}

		booking.status = "cancelled";
		await booking.save();

		res.status(200).json({ success: true, message: "Réservation annulée." });
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de l'annulation de la réservation",
		});
	}
};
