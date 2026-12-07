import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtSecret, type AuthRequest } from "../middlewares/authMiddleware.js";
import {
	PASSWORD_RULES,
	isStrongPassword,
	isValidEmail,
	isValidUsername,
} from "../utils/validation.js";

const signToken = (user: { _id: unknown; email: string }) =>
	jwt.sign({ userId: String(user._id), email: user.email }, getJwtSecret(), {
		expiresIn: "7d", // Le token expire dans 7 jours
		algorithm: "HS256",
	});

// --- INSCRIPTION ---
export const register = async (req: Request, res: Response) => {
	try {
		const { username, password } = req.body ?? {};
		const email = typeof req.body?.email === "string" ? req.body.email.trim() : req.body?.email;

		// 1. Valider les champs (on exige des chaînes : protège aussi contre l'injection NoSQL)
		const errors: string[] = [];
		if (!isValidUsername(username))
			errors.push(
				"Le nom d'utilisateur doit contenir 3 à 30 caractères (lettres, chiffres, _ et -).",
			);
		if (!isValidEmail(email)) errors.push("Adresse e-mail invalide.");
		if (!isStrongPassword(password)) errors.push(PASSWORD_RULES);

		if (errors.length > 0) {
			return res.status(400).json({
				success: false,
				message: errors[0],
				errors,
			});
		}

		// 2. Vérifier si l'utilisateur existe déjà
		const normalizedEmail = (email as string).toLowerCase();
		const existingUser = await User.findOne({ email: normalizedEmail });
		if (existingUser) {
			return res.status(409).json({
				success: false,
				message: "Cette adresse e-mail est déjà utilisée.",
			});
		}

		// 3. Crypter le mot de passe (hachage avec bcrypt)
		const saltRounds = 10;
		const hashedPassword = await bcrypt.hash(password as string, saltRounds);

		// 4. Créer et sauvegarder le nouvel utilisateur
		const newUser = new User({
			username,
			email: normalizedEmail,
			password: hashedPassword,
		});
		const savedUser = await newUser.save();

		res.status(201).json({
			success: true,
			message: "Compte créé avec succès. Vous pouvez maintenant vous connecter.",
			data: {
				id: savedUser._id,
				username: savedUser.username,
				email: savedUser.email,
			},
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de l'inscription",
		});
	}
};

// --- CONNEXION ---
export const login = async (req: Request, res: Response) => {
	try {
		const { password } = req.body ?? {};
		const email = typeof req.body?.email === "string" ? req.body.email.trim() : req.body?.email;

		if (!isValidEmail(email) || typeof password !== "string" || !password) {
			return res.status(400).json({
				success: false,
				message: "Email et mot de passe obligatoires.",
			});
		}

		// 1. Chercher l'utilisateur par son email
		const user = await User.findOne({ email: email.toLowerCase() });

		// 2. Comparer le mot de passe tapé avec le mot de passe crypté en base
		// (même message d'erreur dans les deux cas : on ne révèle pas si le compte existe)
		const isPasswordValid = user
			? await bcrypt.compare(password, user.password)
			: false;
		if (!user || !isPasswordValid) {
			return res.status(401).json({
				success: false,
				message: "Email ou mot de passe incorrect.",
			});
		}

		// 3. Générer un nouveau token JWT
		const token = signToken(user);

		res.status(200).json({
			success: true,
			message: "Connexion réussie !",
			token,
			data: {
				id: user._id,
				username: user.username,
				email: user.email,
			},
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de la connexion",
		});
	}
};

// --- UTILISATEUR CONNECTÉ ---
export const getMe = async (req: AuthRequest, res: Response) => {
	try {
		const user = await User.findById(req.user?.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "Utilisateur introuvable.",
			});
		}

		res.status(200).json({
			success: true,
			data: { id: user._id, username: user.username, email: user.email },
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "Erreur lors de la récupération du profil",
		});
	}
};
