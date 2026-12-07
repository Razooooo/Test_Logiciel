import "dotenv/config";
import mongoose from "mongoose";
import Room from "../models/Room.js";

const ROOMS = [
	{ name: "Salle Alpha", capacity: 4, equipments: ["wifi", "ecran"], description: "Petite salle de réunion lumineuse." },
	{ name: "Salle Bêta", capacity: 8, equipments: ["wifi", "ecran", "visio"], description: "Salle équipée pour la visioconférence." },
	{ name: "Salle Gamma", capacity: 12, equipments: ["wifi", "projecteur", "tableau"], description: "Idéale pour les ateliers." },
	{ name: "Salle Delta", capacity: 20, equipments: ["wifi", "projecteur", "visio", "tableau"], description: "Grande salle de conférence." },
	{ name: "Bureau Zen", capacity: 2, equipments: ["wifi"], description: "Espace calme pour entretiens." },
	{ name: "Salle Omega", capacity: 30, equipments: ["wifi", "projecteur", "visio", "sono"], description: "Amphithéâtre modulable." },
];

// Ajoute les chambres de démonstration si la collection est vide
export const seedRooms = async () => {
	if ((await Room.countDocuments()) === 0) {
		await Room.insertMany(ROOMS);
		console.log(`🛏️  ${ROOMS.length} chambres ajoutées.`);
	}
};

// Lancement manuel : pnpm seed
if (process.argv[1]?.includes("seed")) {
	await mongoose.connect(process.env.MONGO_URI as string);
	await seedRooms();
	await mongoose.disconnect();
}
