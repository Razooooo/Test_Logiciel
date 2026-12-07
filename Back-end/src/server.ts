import "dotenv/config"; // Charge les variables du fichier .env dès le démarrage
import app from "./app.js";
import connectDB from "./config/db.js";
import { seedRooms } from "./config/seed.js";

// On définit le port : soit celui du fichier .env, soit le port 3001 par défaut
const PORT = process.env.PORT || 3001;

// Règle d'or : On connecte d'abord la base de données, et SEULEMENT SI ça réussit, on lance le serveur
connectDB().then(async () => {
	await seedRooms(); // Chambres de démonstration au premier lancement
	app.listen(PORT, () => {
		console.log(`🚀 Serveur en cours d'exécution sur le port ${PORT}`);
	});
});
