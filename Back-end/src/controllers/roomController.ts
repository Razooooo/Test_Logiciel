import type { Request, Response } from "express";
import mongoose from "mongoose";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import { validateSlot } from "../utils/validation.js";

const formatRoom = (room: any, available?: boolean) => ({
	id: room._id,
	name: room.name,
	capacity: room.capacity,
	equipments: room.equipments,
	description: room.description,
	...(available === undefined ? {} : { available }),
});

// --- READ : Liste des chambres (filtres : capacité, équipements, disponibilité sur un créneau) ---
export const getRooms = async (req: Request, res: Response) => {
	try {
		const { minCapacity, equipment, date, start, end } = req.query;

		// 1. Construire le filtre de recherche
		const filter: Record<string, unknown> = {};

		if (minCapacity !== undefined) {
			const capacity = Number(minCapacity);
			if (typeof minCapacity !== "string" || !Number.isFinite(capacity) || capacity < 0) {
				return res.status(400).json({
					success: false,
					message: "Capacité minimale invalide.",
				});
			}
			filter.capacity = { $gte: capacity };
		}

		if (equipment !== undefined) {
			if (typeof equipment !== "string") {
				return res.status(400).json({
					success: false,
					message: "Filtre équipement invalide.",
				});
			}
			const list = equipment.split(",").filter(Boolean);
			if (list.length > 0) filter.equipments = { $all: list };
		}

		const rooms = await Room.find(filter).sort({ capacity: 1, name: 1 });

		// 2. Sans créneau demandé, on renvoie simplement la liste
		if (date === undefined && start === undefined && end === undefined) {
			return res.status(200).json({
				success: true,
				data: rooms.map((room) => formatRoom(room)),
			});
		}

		// 3. Avec un créneau : on indique pour chaque chambre si elle est libre
		const slotError = validateSlot(date, start, end, new Date());
		if (slotError) {
			return res.status(400).json({ success: false, message: slotError });
		}

		const busyBookings = await Booking.find({
			date: date as string,
			status: "active",
			start: { $lt: end as string },
			end: { $gt: start as string },
		});
		const busyRoomIds = new Set(busyBookings.map((b) => String(b.room)));

		res.status(200).json({
			success: true,
			data: rooms.map((room) => formatRoom(room, !busyRoomIds.has(String(room._id)))),
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de la récupération des chambres",
		});
	}
};

// --- READ : Détail d'une chambre ---
export const getRoomById = async (req: Request, res: Response) => {
	try {
		const id = String(req.params.id);
		if (!mongoose.isValidObjectId(id)) {
			return res.status(400).json({ success: false, message: "Identifiant invalide." });
		}

		const room = await Room.findById(id);
		if (!room) {
			return res.status(404).json({ success: false, message: "Chambre introuvable." });
		}

		res.status(200).json({ success: true, data: formatRoom(room) });
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de la récupération de la chambre",
		});
	}
};
