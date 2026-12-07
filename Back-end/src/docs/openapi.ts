// Documentation OpenAPI de l'API EasyBooking (affichée sur /api-docs)
const bearer = [{ bearerAuth: [] }];
const json = (properties: Record<string, unknown>, required: string[] = []) => ({
	required: true,
	content: { "application/json": { schema: { type: "object", required, properties } } },
});
const str = { type: "string" };

const openApiSpec = {
	openapi: "3.0.3",
	info: {
		title: "EasyBooking API",
		version: "1.0.0",
		description:
			"API de gestion des réservations de chambres. Toutes les réponses ont la forme { success, message?, data? }.",
	},
	servers: [{ url: "/api" }],
	components: {
		securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
	},
	paths: {
		"/auth/register": {
			post: {
				tags: ["Auth"],
				summary: "Créer un compte",
				requestBody: json({ username: str, email: str, password: str }, ["username", "email", "password"]),
				responses: { "201": { description: "Compte créé" }, "400": { description: "Données invalides" }, "409": { description: "E-mail déjà utilisé" } },
			},
		},
		"/auth/login": {
			post: {
				tags: ["Auth"],
				summary: "Se connecter (renvoie un token JWT)",
				requestBody: json({ email: str, password: str }, ["email", "password"]),
				responses: { "200": { description: "Connecté" }, "401": { description: "Identifiants incorrects" }, "429": { description: "Trop de tentatives" } },
			},
		},
		"/auth/me": {
			get: { tags: ["Auth"], summary: "Utilisateur de la session", security: bearer, responses: { "200": { description: "OK" }, "401": { description: "Non authentifié" } } },
		},
		"/rooms": {
			get: {
				tags: ["Chambres"],
				summary: "Liste des chambres avec filtres",
				description: "Avec date + start + end, chaque chambre contient `available` pour ce créneau.",
				security: bearer,
				parameters: [
					{ name: "minCapacity", in: "query", schema: { type: "integer" } },
					{ name: "equipment", in: "query", schema: str, description: "Ex: wifi,visio" },
					{ name: "date", in: "query", schema: str, description: "AAAA-MM-JJ" },
					{ name: "start", in: "query", schema: str, description: "HH:MM" },
					{ name: "end", in: "query", schema: str, description: "HH:MM" },
				],
				responses: { "200": { description: "OK" }, "400": { description: "Filtre invalide" } },
			},
		},
		"/rooms/{id}": {
			get: { tags: ["Chambres"], summary: "Détail d'une chambre", security: bearer, parameters: [{ name: "id", in: "path", required: true, schema: str }], responses: { "200": { description: "OK" }, "404": { description: "Introuvable" } } },
		},
		"/bookings": {
			get: { tags: ["Réservations"], summary: "Mes réservations (passées, à venir, annulées)", security: bearer, responses: { "200": { description: "OK" } } },
			post: {
				tags: ["Réservations"],
				summary: "Réserver une chambre sur un créneau",
				security: bearer,
				requestBody: json({ roomId: str, date: str, start: str, end: str }, ["roomId", "date", "start", "end"]),
				responses: { "201": { description: "Réservation confirmée" }, "400": { description: "Créneau invalide" }, "404": { description: "Chambre introuvable" }, "409": { description: "Créneau déjà réservé" } },
			},
		},
		"/bookings/{id}": {
			delete: { tags: ["Réservations"], summary: "Annuler une réservation", security: bearer, parameters: [{ name: "id", in: "path", required: true, schema: str }], responses: { "200": { description: "Annulée" }, "404": { description: "Introuvable" }, "409": { description: "Déjà annulée" } } },
		},
	},
};

export default openApiSpec;
