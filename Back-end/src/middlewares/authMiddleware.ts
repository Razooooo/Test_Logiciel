import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export const getJwtSecret = () =>
	process.env.JWT_SECRET || "cle_secrete_temporaire_super_securisee";

export type AuthRequest = Request & {
	user?: { userId: string; email: string };
};

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		// 1. Récupérer le header "Authorization" de la requête
		const authHeader = req.headers.authorization;

		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			return res.status(401).json({
				success: false,
				message: "Accès non autorisé. Token manquant.",
			});
		}

		// 2. Extraire le token (en retirant le mot "Bearer ")
		const token = authHeader.split(" ")[1];

		// 3. Vérifier la validité du token (algorithme imposé pour refuser "none")
		const decoded = jwt.verify(token, getJwtSecret(), {
			algorithms: ["HS256"],
		}) as { userId: string; email: string };

		// 4. Ajouter les infos de l'utilisateur décodé à la requête pour les utiliser plus tard
		req.user = decoded;

		// 5. Tout est bon, on passe au contrôleur suivant !
		next();
	} catch {
		return res.status(401).json({
			success: false,
			message: "Token invalide ou expiré.",
		});
	}
};
