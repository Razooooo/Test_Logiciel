import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import openApiSpec from "./docs/openapi.js";
import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

const app = express();

// Middlewares essentiels
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" })); // Indispensable pour lire le JSON dans les requêtes POST

// Route de santé (pour tester si le serveur répond)
app.get("/api/health", (_req, res) => {
	res.status(200).json({ status: "ok" });
});

app.get("/api-docs.json", (_req, res) => {
	res.json(openApiSpec);
});
// Swagger UI utilise des scripts inline : on retire la CSP uniquement pour /api-docs
app.use(
	"/api-docs",
	(_req: Request, res: Response, next: NextFunction) => {
		res.removeHeader("Content-Security-Policy");
		next();
	},
	swaggerUi.serve,
	swaggerUi.setup(openApiSpec),
);

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);

// Route inconnue
app.use((_req, res) => {
	res.status(404).json({ success: false, message: "Route introuvable." });
});

// Erreurs globales (JSON invalide, corps trop gros...)
app.use(
	(
		err: Error & { type?: string },
		_req: Request,
		res: Response,
		_next: NextFunction,
	) => {
		if (err.type === "entity.parse.failed")
			return res.status(400).json({ success: false, message: "JSON invalide." });
		if (err.type === "entity.too.large")
			return res.status(413).json({ success: false, message: "Requête trop volumineuse." });
		console.error(err);
		res.status(500).json({ success: false, message: "Erreur interne du serveur." });
	},
);

export default app;
